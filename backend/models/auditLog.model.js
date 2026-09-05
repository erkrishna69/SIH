const mongoose = require('mongoose');

/**
 * NIRIKSHAN - System Audit Trail Model
 * File: backend/models/auditLog.model.js
 * Immutable ledger of all administrative duty assignments, facility updates, and security events.
 */
const AuditLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
      required: true,
      index: true,
    },
    actorOfficerId: {
      type: String,
      required: true,
    },
    actorRole: {
      type: String,
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        'INSPECTION_ASSIGNED',
        'INSPECTION_REASSIGNED',
        'INSPECTION_CANCELLED',
        'FACILITY_REGISTERED',
        'FACILITY_MODIFIED',
        'VIOLATION_REPORTED',
        'VIOLATION_STATUS_CHANGED',
        'OFFICER_STATUS_CHANGED',
        'OFFICER_CREATED',
        'OFFICER_MODIFIED',
        'OFFICER_DEACTIVATED',
        'OFFICER_REACTIVATED',
        'OFFICER_PIN_RESET',
        'OFFICER_PHOTO_UPLOADED',
        'SECURITY_LOGIN',
        'SECURITY_ACCESS_DENIED',
        'PRESENCE_VERIFIED',
        'INSPECTION_COMPLETED',
      ],
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      required: true, // e.g. 'Inspection', 'Facility', 'Violation'
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },
    userAgent: {
      type: String,
      default: 'NIRIKSHAN-Client',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Audit logs are immutable
  }
);

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);

module.exports = AuditLog;
