const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * NIRIKSHAN - Officer & Administrator Account Model
 * File: backend/models/officer.model.js
 * Comprehensive identity, RBAC privileges, jurisdiction boundaries, and real-time presence.
 */
const OfficerSchema = new mongoose.Schema(
  {
    // Unique Officer/Admin Staff ID (e.g. INSP-2026-042, ADMIN-2026-001)
    officerId: {
      type: String,
      required: [true, 'Officer Staff ID is mandatory'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },

    // Full Official Name
    name: {
      type: String,
      required: [true, 'Officer name is mandatory'],
      trim: true,
    },

    // Registered Government or Whitelisted Google Email
    email: {
      type: String,
      required: [true, 'Registered email is mandatory'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    // Hashed 6-digit Security PIN / Password
    pinHash: {
      type: String,
      required: [true, 'Security PIN is mandatory'],
    },

    // Official Police / Directorate Badge Number
    badgeNumber: {
      type: String,
      required: [true, 'Badge number is mandatory'],
      unique: true,
      trim: true,
      uppercase: true,
    },

    // Primary Assigned Regional Zone (e.g. 'NORTH_ZONE', 'CENTRAL_DELHI')
    jurisdictionZone: {
      type: String,
      required: [true, 'Jurisdiction zone is mandatory'],
      trim: true,
      index: true,
    },

    // Multi-regional access array for Supervisors / Admins
    allowedJurisdictions: {
      type: [String],
      default: function () {
        return this.jurisdictionZone ? [this.jurisdictionZone] : ['ALL'];
      },
    },

    // Role-Based Access Control
    role: {
      type: String,
      enum: ['OFFICER', 'INSPECTOR', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN'],
      default: 'OFFICER',
      index: true,
    },

    // Operational Duty Status
    dutyStatus: {
      type: String,
      enum: ['ON_DUTY', 'OFF_DUTY', 'LEAVE'],
      default: 'OFF_DUTY',
      index: true,
    },

    // Real-Time Network & WebSocket Connection Status
    connectionStatus: {
      type: String,
      enum: ['ONLINE', 'AWAY', 'OFFLINE'],
      default: 'OFFLINE',
      index: true,
    },

    // Heartbeat timestamp of last app communication
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },

    // Cloudinary Profile Photo Asset
    avatar: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },

    // Account Status (Suspended / Active)
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // First Login Security PIN Rotation Flag
    mustChangePin: {
      type: Boolean,
      default: false,
    },

    // Deactivation tracking
    deactivatedAt: {
      type: Date,
      default: null,
    },
    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
      default: null,
    },

    // Google Single Sign-On Access
    isWhitelistedForGoogle: {
      type: Boolean,
      default: true,
    },

    // Audit and Brute-Force Counters
    lastLoginAt: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'logins',
  }
);

// Method: Verify entered plain PIN against stored hash
OfficerSchema.methods.matchPin = async function (enteredPin) {
  return await bcrypt.compare(enteredPin, this.pinHash);
};

// Method: Return public profile excluding hash
OfficerSchema.methods.toPublicProfile = function () {
  return {
    id: this._id,
    officerId: this.officerId,
    name: this.name,
    email: this.email,
    badgeNumber: this.badgeNumber,
    jurisdictionZone: this.jurisdictionZone,
    allowedJurisdictions: this.allowedJurisdictions,
    role: this.role === 'INSPECTOR' ? 'OFFICER' : this.role,
    dutyStatus: this.dutyStatus,
    connectionStatus: this.connectionStatus,
    lastSeenAt: this.lastSeenAt,
    avatar: this.avatar || null,
    isActive: this.isActive,
    mustChangePin: this.mustChangePin || false,
    deactivatedAt: this.deactivatedAt || null,
    isWhitelistedForGoogle: this.isWhitelistedForGoogle,
    lastLoginAt: this.lastLoginAt,
  };
};

// Pre-Save: Automatically hash pinHash if modified
OfficerSchema.pre('save', async function (next) {
  if (!this.isModified('pinHash')) {
    return next();
  }
  // Defensive guard: if pinHash is already a bcrypt hash (e.g. $2a$, $2b$, $2y$), do not re-hash!
  if (typeof this.pinHash === 'string' && /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(this.pinHash)) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.pinHash = await bcrypt.hash(this.pinHash, salt);
  next();
});

const Officer = mongoose.models.Officer || mongoose.model('Officer', OfficerSchema);
const Login = mongoose.models.Login || mongoose.model('Login', OfficerSchema);

module.exports = Officer;
module.exports.Officer = Officer;
module.exports.Login = Login;
