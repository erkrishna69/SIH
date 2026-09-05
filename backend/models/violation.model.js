const mongoose = require('mongoose');

/**
 * NIRIKSHAN - Violation & Safety Hazard Model
 * File: backend/models/violation.model.js
 * Tracks reported field violations, severity ratings, remediation lifecycle, and evidence photos.
 */
const ViolationSchema = new mongoose.Schema(
  {
    violationCode: {
      type: String,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
      default: function () {
        return `VIOL-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
      },
    },
    inspection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inspection',
      required: true,
      index: true,
    },
    facility: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facility',
      required: true,
      index: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Violation title is mandatory'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Violation description is mandatory'],
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['REPORTED', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'VERIFIED', 'CLOSED'],
      default: 'REPORTED',
      index: true,
    },
    photoEvidence: [
      {
        url: { type: String, required: true },
        capturedAt: { type: Date, default: Date.now },
        latitude: Number,
        longitude: Number,
      },
    ],
    assignedTechnician: {
      name: String,
      contactPhone: String,
      assignedAt: Date,
    },
    resolutionProof: {
      resolvedAt: Date,
      repairNotes: String,
      repairPhotoUrl: String,
      resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer' },
    },
  },
  {
    timestamps: true,
  }
);

const Violation = mongoose.models.Violation || mongoose.model('Violation', ViolationSchema);
const Issue = mongoose.models.Issue || mongoose.model('Issue', ViolationSchema);

module.exports = Violation;
module.exports.Violation = Violation;
module.exports.Issue = Issue;
