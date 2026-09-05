const Facility = require('../models/facility.model');
const Inspection = require('../models/inspection.model');
const Officer = require('../models/officer.model');
const Violation = require('../models/violation.model');
const AuditLog = require('../models/auditLog.model');

// In-Memory KPI Cache with 15-second TTL to protect MongoDB Atlas from rapid dashboard refreshes
let cachedKpis = null;
let lastKpiFetchTime = 0;
const KPI_CACHE_TTL_MS = 15000;

/**
 * GET /api/v1/admin/overview
 * Executive KPI overview for Command Center Dashboard
 */
exports.getAdminOverview = async (request, reply) => {
  try {
    const now = Date.now();
    if (cachedKpis && now - lastKpiFetchTime < KPI_CACHE_TTL_MS) {
      return reply.status(200).send({
        success: true,
        cached: true,
        data: cachedKpis,
      });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalFacilities,
      activeTodayCount,
      completedTotalCount,
      criticalHazardsCount,
      onlineOfficersCount,
      recentAuditLogs,
    ] = await Promise.all([
      Facility.countDocuments({ isActive: true }),
      Inspection.countDocuments({
        scheduledDate: { $gte: startOfToday, $lte: endOfToday },
        status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
      }),
      Inspection.countDocuments({ status: 'COMPLETED' }),
      Violation.countDocuments({
        severity: { $in: ['CRITICAL', 'HIGH'] },
        status: { $in: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS'] },
      }),
      Officer.countDocuments({ connectionStatus: 'ONLINE' }),
      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select('actorOfficerId actorRole action resourceType details createdAt'),
    ]);

    cachedKpis = {
      kpis: {
        totalFacilities,
        activeTodayCount,
        completedTotalCount,
        criticalHazardsCount,
        onlineOfficersCount,
      },
      recentActivity: recentAuditLogs,
      serverTime: new Date().toISOString(),
    };
    lastKpiFetchTime = now;

    return reply.status(200).send({
      success: true,
      cached: false,
      data: cachedKpis,
    });
  } catch (error) {
    console.error('[adminController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to aggregate administrative overview metrics.',
    });
  }
};

/**
 * GET /api/v1/admin/officers
 * Directory of field officers and supervisors with duty workload
 */
exports.getOfficersList = async (request, reply) => {
  try {
    const officers = await Officer.find({ isActive: true })
      .select('officerId name email badgeNumber jurisdictionZone role dutyStatus connectionStatus lastSeenAt')
      .sort({ name: 1 });

    // Aggregate active duty counts for each officer
    const officerIds = officers.map((o) => o._id);
    const activeDuties = await Inspection.aggregate([
      {
        $match: {
          inspector: { $in: officerIds },
          status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
        },
      },
      {
        $group: {
          _id: '$inspector',
          count: { $sum: 1 },
        },
      },
    ]);

    const dutyMap = {};
    activeDuties.forEach((d) => {
      dutyMap[d._id.toString()] = d.count;
    });

    const formatted = officers.map((o) => ({
      id: o._id,
      officerId: o.officerId,
      name: o.name,
      email: o.email,
      badgeNumber: o.badgeNumber,
      jurisdictionZone: o.jurisdictionZone,
      role: o.role === 'INSPECTOR' ? 'OFFICER' : o.role,
      dutyStatus: o.dutyStatus,
      connectionStatus: o.connectionStatus,
      lastSeenAt: o.lastSeenAt,
      activeTasksCount: dutyMap[o._id.toString()] || 0,
    }));

    return reply.status(200).send({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error('[adminController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to retrieve officer directory.',
    });
  }
};

/**
 * GET /api/v1/admin/audit-logs
 * Paginated query for security and operational audit trail
 */
exports.getAuditLogs = async (request, reply) => {
  try {
    const { action, page = 1, limit = 50 } = request.query || {};
    const query = {};
    if (action) query.action = action;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const total = await AuditLog.countDocuments(query);

    return reply.status(200).send({
      success: true,
      count: logs.length,
      total,
      page: parseInt(page, 10),
      data: logs,
    });
  } catch (error) {
    console.error('[adminController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to retrieve audit trail.',
    });
  }
};
