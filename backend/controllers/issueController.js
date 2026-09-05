const Violation = require('../models/violation.model');
const Facility = require('../models/facility.model');
const { logAuditEvent } = require('../services/audit.service');
const { emitToAdmins } = require('../realtime/socketManager');

/**
 * GET /api/v1/issues
 * Retrieve all reported safety violations and hazards
 */
exports.getAllIssues = async (request, reply) => {
  try {
    const { severity, status } = request.query || {};
    const filter = {};

    if (severity && severity !== 'ALL') filter.severity = severity.toUpperCase();
    if (status && status !== 'ALL') filter.status = status.toUpperCase();

    const issues = await Violation.find(filter)
      .populate('facility', 'name facilityCode address category')
      .populate('reportedBy', 'name officerId badgeNumber')
      .sort({ createdAt: -1 });

    const formatted = issues.map((iss) => ({
      id: iss._id,
      violationCode: iss.violationCode || `VIOL-${iss._id.toString().slice(-4).toUpperCase()}`,
      facilityName: iss.facility ? iss.facility.name : 'Unknown Facility',
      facilityCode: iss.facility ? iss.facility.facilityCode : 'N/A',
      facilityAddress: iss.facility ? iss.facility.address : '',
      title: iss.title,
      description: iss.description,
      category: iss.category,
      severity: iss.severity,
      status: iss.status,
      reportedBy: iss.reportedBy ? iss.reportedBy.name : 'Field Officer',
      reportedAt: iss.createdAt
        ? new Date(iss.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Today, 08:30 AM',
      workOrderRef: iss.assignedTechnician ? `WO-${iss._id.toString().slice(-4).toUpperCase()}` : undefined,
    }));

    return reply.status(200).send({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error('[issueController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to retrieve safety violations.',
    });
  }
};

/**
 * POST /api/v1/issues
 * Report a new safety hazard or violation during inspection
 */
exports.reportIssue = async (request, reply) => {
  try {
    const officer = request.officer;
    const { inspectionId, facilityId, facilityCode, title, description, category, severity, photoEvidence } =
      request.body || {};

    if (!title || !category || !severity) {
      return reply.status(400).send({
        success: false,
        error: 'Missing required fields: title, category, severity.',
      });
    }

    let targetFacilityId = facilityId;
    let facilityObj = null;
    if (!targetFacilityId && facilityCode) {
      facilityObj = await Facility.findOne({ facilityCode: facilityCode.toUpperCase() });
      if (facilityObj) targetFacilityId = facilityObj._id;
    } else if (targetFacilityId) {
      facilityObj = await Facility.findById(targetFacilityId);
    }

    const validSeverity = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(severity.toUpperCase())
      ? severity.toUpperCase()
      : 'MEDIUM';

    const issue = await Violation.create({
      inspection: inspectionId,
      facility: targetFacilityId,
      reportedBy: officer._id,
      title: title.trim(),
      description: description || 'Reported on site by inspection officer.',
      category: category.trim(),
      severity: validSeverity,
      status: 'REPORTED',
      photoEvidence: photoEvidence || [],
    });

    // Record Audit Event
    await logAuditEvent({
      actor: officer,
      action: 'VIOLATION_REPORTED',
      resourceType: 'Violation',
      resourceId: issue._id,
      details: {
        title: issue.title,
        severity: validSeverity,
        facilityName: facilityObj ? facilityObj.name : 'Unknown',
      },
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
    });

    // Real-Time Notification to all connected Command Center screens
    emitToAdmins('HAZARD_REPORTED', {
      violationId: issue._id,
      violationCode: issue.violationCode,
      title: issue.title,
      severity: validSeverity,
      facilityName: facilityObj ? facilityObj.name : 'Unknown Premises',
      reportedBy: officer.name,
      reportedAt: new Date().toISOString(),
    });

    return reply.status(201).send({
      success: true,
      message: 'Safety violation reported successfully.',
      data: issue,
    });
  } catch (error) {
    console.error('[issueController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to report safety violation.',
    });
  }
};

/**
 * PATCH /api/v1/issues/:id/status
 * Admin: Update status of a safety violation (e.g. ASSIGNED, RESOLVED, VERIFIED)
 */
exports.updateIssueStatus = async (request, reply) => {
  try {
    const { id } = request.params;
    const { status, repairNotes } = request.body || {};

    const validStatuses = ['REPORTED', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'VERIFIED', 'CLOSED'];
    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return reply.status(400).send({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const issue = await Violation.findById(id).populate('facility');
    if (!issue) {
      return reply.status(404).send({
        success: false,
        error: 'Safety violation record not found.',
      });
    }

    const previousStatus = issue.status;
    issue.status = status.toUpperCase();

    if (status.toUpperCase() === 'RESOLVED') {
      issue.resolutionProof = {
        resolvedAt: new Date(),
        repairNotes: repairNotes || 'Resolved by site remediation authority.',
        resolvedBy: request.officer._id,
      };
    }

    await issue.save();

    // Record Audit Event
    await logAuditEvent({
      actor: request.officer,
      action: 'VIOLATION_STATUS_CHANGED',
      resourceType: 'Violation',
      resourceId: issue._id,
      details: {
        previousStatus,
        newStatus: issue.status,
        facilityName: issue.facility?.name,
      },
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
    });

    // Real-Time Notification to Admins
    emitToAdmins('VIOLATION_UPDATED', {
      violationId: issue._id,
      title: issue.title,
      status: issue.status,
    });

    return reply.status(200).send({
      success: true,
      message: `Violation status updated to ${issue.status}.`,
      data: issue,
    });
  } catch (error) {
    console.error('[issueController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to update safety violation status.',
    });
  }
};
