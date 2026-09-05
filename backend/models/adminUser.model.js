const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * NIRIKSHAN - Dedicated Admin Identity & Security Model
 * File: backend/models/adminUser.model.js
 * Isolated security boundary for Ministry Admins and Command Center Directors.
 */
const AdminUserSchema = new mongoose.Schema(
  {
    // Unique Admin Staff Identifier (e.g. ADMIN-2026-001)
    adminId: {
      type: String,
      required: [true, 'Admin ID is mandatory'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },

    // Official Name
    name: {
      type: String,
      required: [true, 'Official name is mandatory'],
      trim: true,
    },

    // Official Government Email
    email: {
      type: String,
      required: [true, 'Email is mandatory'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    // Salted & Hashed Password (Cost 12)
    passwordHash: {
      type: String,
      required: [true, 'Password hash is mandatory'],
      select: false, // Never returned by default in queries
    },

    passwordChangedAt: {
      type: Date,
      default: Date.now,
    },

    // Progressive Lockout Counters
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },

    // Multi-Factor Authentication (TOTP)
    mfaEnabled: {
      type: Boolean,
      default: true,
    },

    mfaSecretEncrypted: {
      type: String,
      select: false,
    },

    mfaSecretIV: {
      type: String,
      select: false,
    },

    mfaSecretTag: {
      type: String,
      select: false,
    },

    // Hashed One-Time Recovery Codes (8-10 codes)
    recoveryCodes: [
      {
        codeHash: { type: String, required: true },
        used: { type: Boolean, default: false },
        usedAt: { type: Date, default: null },
      },
    ],

    // Granular Role & Permission Matrix
    roles: {
      type: [String],
      enum: ['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'SUPERVISOR', 'INSPECTOR_MANAGER', 'VIEWER', 'AUDITOR'],
      default: ['DEPARTMENT_ADMIN'],
    },

    permissions: {
      type: [String],
      default: [
        'facility:create',
        'facility:update',
        'facility:delete',
        'inspection:assign',
        'inspection:cancel',
        'inspection:view',
        'admin:manage',
        'reports:view',
        'reports:export',
        'audit:view',
      ],
    },

    // Account Status
    status: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'DISABLED'],
      default: 'ACTIVE',
      index: true,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    lastLoginIp: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Password validation with timing-safe comparison
AdminUserSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

// Check if account is currently locked out
AdminUserSchema.methods.isLocked = function () {
  return this.lockedUntil && this.lockedUntil > new Date();
};

// Record a failed login attempt with progressive exponential backoff lockout
AdminUserSchema.methods.recordFailedAttempt = async function () {
  this.failedLoginAttempts += 1;
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });

  if (this.failedLoginAttempts >= 10) {
    // 10 failed attempts -> 1 Hour Lock
    this.lockedUntil = new Date(Date.now() + 60 * 60 * 1000);
    console.error(`[${timestamp}] [SECURITY ALERT] CRITICAL LOCKOUT: Admin ${this.adminId} locked for 1 HOUR due to 10 consecutive failed logins!`);
  } else if (this.failedLoginAttempts >= 5) {
    // 5 failed attempts -> 15 Minute Lock
    this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    console.warn(`[${timestamp}] [SECURITY WARNING] TEMPORARY LOCKOUT: Admin ${this.adminId} locked for 15 MINUTES due to 5 consecutive failed logins!`);
  } else {
    console.warn(`[${timestamp}] [SECURITY NOTICE] Admin ${this.adminId} failed login attempt (${this.failedLoginAttempts}/5).`);
  }

  await this.save();
};

// Reset failure counters on successful full login
AdminUserSchema.methods.resetFailedAttempts = async function (ip) {
  this.failedLoginAttempts = 0;
  this.lockedUntil = null;
  this.lastLoginAt = new Date();
  if (ip) this.lastLoginIp = ip;
  await this.save();
};

// Returns public-safe admin profile (no password, no encrypted secrets)
AdminUserSchema.methods.toSafeProfile = function () {
  return {
    id: this._id,
    adminId: this.adminId,
    name: this.name,
    email: this.email,
    roles: this.roles,
    permissions: this.permissions,
    mfaEnabled: this.mfaEnabled,
    status: this.status,
    lastLoginAt: this.lastLoginAt,
  };
};

module.exports = mongoose.model('AdminUser', AdminUserSchema);
