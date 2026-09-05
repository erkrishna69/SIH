const mongoose = require('mongoose');

/**
 * NIRIKSHAN - Admin Server-Side Session Storage Model
 * File: backend/models/adminSession.model.js
 * Tracks active admin devices, rotating refresh tokens, and server-side revocations.
 */
const AdminSessionSchema = new mongoose.Schema(
  {
    // Cryptographically random opaque session identifier
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Reference to Admin
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
      index: true,
    },

    // SHA-256 hash of active refresh token for rotation verification
    refreshTokenHash: {
      type: String,
      required: true,
    },

    // Device and Network Context
    userAgent: {
      type: String,
      default: 'Unknown Browser',
    },

    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },

    // State of Two-Factor Authentication
    isMfaVerified: {
      type: Boolean,
      default: false,
    },

    // Ephemeral Challenge Token (for 3-minute stage 1 to stage 2 transition)
    challengeTokenHash: {
      type: String,
      default: null,
    },

    // Absolute Expiration with Automatic MongoDB TTL Purging
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },

    // Manual or Emergency Revocation Tracking
    isRevoked: {
      type: Boolean,
      default: false,
      index: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revokedReason: {
      type: String,
      default: null,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Method to revoke this specific session
AdminSessionSchema.methods.revoke = async function (reason = 'USER_LOGOUT') {
  this.isRevoked = true;
  this.revokedAt = new Date();
  this.revokedReason = reason;
  await this.save();
};

module.exports = mongoose.model('AdminSession', AdminSessionSchema);
