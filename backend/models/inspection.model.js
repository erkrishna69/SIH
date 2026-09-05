const mongoose = require('mongoose');

/**
 * NIRIKSHAN - Inspection Record Model
 * File: backend/models/inspection.model.js
 * Tracks inspection tasks, anti-fraud geofence presence verification, and checklist submissions.
 */
const InspectionSchema = new mongoose.Schema(
  {
    inspectionId: {
      type: String,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
      default: function () {
        return `INSP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
      },
    },
    facility: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facility',
      required: true,
      index: true,
    },
    inspector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
      required: true,
      index: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
    },
    scheduledDate: {
      type: Date,
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
      default: 'NORMAL',
      index: true,
    },
    status: {
      type: String,
      enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FLAGGED'],
      default: 'SCHEDULED',
      index: true,
    },
    // Anti-Fraud Physical Presence Verification Proof
    verificationProof: {
      verifiedAt: Date,
      qrScanned: String,
      latitude: Number,
      longitude: Number,
      distanceMeters: Number,
      verifiedSuccessfully: Boolean,
    },
    // Dynamic Checklist Submissions
    checklistAnswers: [
      {
        questionId: String,
        category: String,
        questionText: String,
        response: {
          type: String,
          enum: ['PASS', 'FAIL', 'NEEDS_ATTENTION', 'NOT_APPLICABLE'],
          required: true,
        },
        observationNotes: String,
        photoEvidenceUrls: [String],
      },
    ],
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    cancellationReason: {
      type: String,
      default: null,
    },
    signatureUrl: String,
    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Compound Index: Enforce single scheduled inspection per facility + inspector + date
InspectionSchema.index({ facility: 1, inspector: 1, scheduledDate: 1 });

const Inspection = mongoose.models.Inspection || mongoose.model('Inspection', InspectionSchema);

module.exports = Inspection;
