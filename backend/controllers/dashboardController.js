const Inspection = require('../models/inspection.model');
const Violation = require('../models/violation.model');

/**
 * GET /api/v1/dashboard/stats
 * Aggregate real-time KPI metrics from MongoDB Atlas for the officer's shift
 */
exports.getDashboardStats = async (request, reply) => {
  try {
    const officerId = request.officer._id;

    // Run parallel count queries on MongoDB Atlas
    const [assignedCount, completedCount, violationsCount, urgentAlertsCount] = await Promise.all([
      Inspection.countDocuments({
        inspector: officerId,
        status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
      }),
      Inspection.countDocuments({
        inspector: officerId,
        status: 'COMPLETED',
      }),
      Violation.countDocuments({
        status: { $nin: ['RESOLVED', 'CLOSED', 'VERIFIED'] },
      }),
      Violation.countDocuments({
        severity: { $in: ['CRITICAL', 'HIGH'] },
        status: { $nin: ['RESOLVED', 'CLOSED', 'VERIFIED'] },
      }),
    ]);

    return reply.status(200).send({
      success: true,
      data: {
        assignedCount,
        completedCount,
        violationsCount,
        urgentAlertsCount,
      },
    });
  } catch (error) {
    console.error('[dashboardController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to aggregate dashboard statistics.',
    });
  }
};
