const AuditLog = require('../models/auditLog.model');

/**
 * NIRIKSHAN - Audit Logging Service
 * File: backend/services/audit.service.js
 * Asynchronously writes immutable security and operational audit records.
 */

/**
 * Record an audit log entry in MongoDB Atlas.
 * @param {Object} params
 * @param {Object} params.actor The authenticated officer/admin initiating the action
 * @param {string} params.action Enum action string (e.g. 'INSPECTION_ASSIGNED')
 * @param {string} params.resourceType 'Inspection' | 'Facility' | 'Violation' | 'Officer'
 * @param {string|ObjectId} params.resourceId The ID of the affected resource
 * @param {Object} [params.details] Key-value metadata describing changes
 * @param {string} [params.ipAddress] Request IP
 * @param {string} [params.userAgent] Request User-Agent
 */
async function logAuditEvent({
  actor,
  action,
  resourceType,
  resourceId,
  details = {},
  ipAddress = '127.0.0.1',
  userAgent = 'NIRIKSHAN-Client',
}) {
  try {
    if (!actor || !action || !resourceType || !resourceId) {
      return;
    }

    await AuditLog.create({
      actorId: actor._id || actor.id,
      actorOfficerId: actor.officerId || 'SYSTEM',
      actorRole: actor.role || 'ADMIN',
      action,
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    // Non-blocking catch to ensure audit logging failure does not break core transaction
    console.error('[AUDIT_LOG_ERROR] Failed to persist audit entry:', err.message);
  }
}

module.exports = { logAuditEvent };
