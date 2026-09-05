const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Redis = require('ioredis');
const AdminSession = require('../models/adminSession.model');
const AdminUser = require('../models/adminUser.model');

/**
 * NIRIKSHAN - Enterprise Session Management Service
 * File: backend/services/session.service.js
 * Dual-layer session store: High-speed Redis caching + Persistent MongoDB fallback,
 * featuring automatic refresh token rotation and token family compromise detection.
 */

// JWT Secrets dedicated strictly to Admin boundaries
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'nirikshan_admin_dedicated_jwt_secret_key_2026_bank_level_secure';
const ACCESS_TOKEN_EXPIRY = '15m'; // Short-lived 15 minutes
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

// Redis Client with graceful offline fallback
let redisClient = null;
let isRedisAvailable = false;

try {
  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    retryStrategy: () => null, // Don't crash loop if Redis is not locally installed
    enableOfflineQueue: false,
    lazyConnect: true,
  });

  redisClient.connect().then(() => {
    isRedisAvailable = true;
    console.log('[REDIS] Connected successfully. Redis session cache ACTIVE.');
  }).catch(() => {
    isRedisAvailable = false;
    // Silent fallback to MongoDB session store
  });

  redisClient.on('error', () => {
    isRedisAvailable = false;
  });
} catch (_) {
  isRedisAvailable = false;
}

/**
 * Generate SHA-256 hash of a raw token
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Sign an Admin Access Token (15-minute lifetime)
 */
function generateAccessToken(admin, sessionId) {
  return jwt.sign(
    {
      sub: admin._id,
      adminId: admin.adminId,
      email: admin.email,
      roles: admin.roles,
      permissions: admin.permissions,
      sessionId,
      type: 'ADMIN_ACCESS',
    },
    ADMIN_JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
}

/**
 * Create a new Server-Side Session
 * @param {object} admin AdminUser document
 * @param {object} request Fastify request
 * @param {boolean} isMfaVerified
 * @returns {Promise<{ sessionId: string, accessToken: string, rawRefreshToken: string, expiresAt: Date }>}
 */
async function createAdminSession(admin, request, isMfaVerified = false) {
  const sessionId = `asess_${crypto.randomBytes(16).toString('hex')}`;
  const rawRefreshToken = `rft_${crypto.randomBytes(32).toString('hex')}`;
  const refreshTokenHash = hashToken(rawRefreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

  const userAgent = request?.headers['user-agent'] || 'Unknown Browser';
  const ipAddress = request?.ip || '127.0.0.1';

  // 1. Persist in MongoDB
  const sessionDoc = await AdminSession.create({
    sessionId,
    admin: admin._id,
    refreshTokenHash,
    userAgent,
    ipAddress,
    isMfaVerified,
    expiresAt,
  });

  // 2. Cache in Redis if active
  if (isRedisAvailable && redisClient) {
    try {
      const cachePayload = JSON.stringify({
        sessionId,
        adminId: admin._id.toString(),
        adminIdentifier: admin.adminId,
        roles: admin.roles,
        permissions: admin.permissions,
        isMfaVerified,
        refreshTokenHash,
        expiresAt: expiresAt.toISOString(),
      });
      await redisClient.setex(`session:${sessionId}`, REFRESH_TOKEN_TTL_SECONDS, cachePayload);
    } catch (_) {}
  }

  const accessToken = generateAccessToken(admin, sessionId);

  return {
    sessionId,
    accessToken,
    rawRefreshToken,
    expiresAt,
    sessionDoc,
  };
}

/**
 * Validate an active session from Redis cache or MongoDB
 * @param {string} sessionId
 * @returns {Promise<{ isValid: boolean, admin: object, session: object }>}
 */
async function validateAdminSession(sessionId) {
  if (!sessionId) return { isValid: false, reason: 'NO_SESSION_ID' };

  // 1. Try Redis cache
  if (isRedisAvailable && redisClient) {
    try {
      const cached = await redisClient.get(`session:${sessionId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        const admin = await AdminUser.findById(parsed.adminId);
        if (admin && admin.status === 'ACTIVE') {
          return { isValid: true, admin, session: parsed };
        }
      }
    } catch (_) {}
  }

  // 2. MongoDB Fallback
  const sessionDoc = await AdminSession.findOne({ sessionId }).populate('admin');
  if (!sessionDoc) {
    return { isValid: false, reason: 'SESSION_NOT_FOUND' };
  }

  if (sessionDoc.isRevoked) {
    return { isValid: false, reason: 'SESSION_REVOKED' };
  }

  if (new Date() > sessionDoc.expiresAt) {
    return { isValid: false, reason: 'SESSION_EXPIRED' };
  }

  if (!sessionDoc.admin || sessionDoc.admin.status !== 'ACTIVE') {
    return { isValid: false, reason: 'ADMIN_INACTIVE' };
  }

  // Update activity timestamp
  sessionDoc.lastActivityAt = new Date();
  await sessionDoc.save();

  return {
    isValid: true,
    admin: sessionDoc.admin,
    session: sessionDoc,
  };
}

/**
 * Rotate Refresh Token with Token Family Replay Compromise Detection
 * @param {string} sessionId
 * @param {string} incomingRefreshToken
 * @returns {Promise<{ success: boolean, newAccessToken?: string, newRefreshToken?: string, error?: string }>}
 */
async function rotateRefreshToken(sessionId, incomingRefreshToken) {
  if (!sessionId || !incomingRefreshToken) {
    return { success: false, error: 'Missing session or refresh token.' };
  }

  const session = await AdminSession.findOne({ sessionId }).populate('admin');
  if (!session) {
    return { success: false, error: 'Invalid session context.' };
  }

  const incomingHash = hashToken(incomingRefreshToken);

  // DETECT REPLAY ATTACK: If token hash doesn't match current active hash, someone is reusing an old token!
  if (session.refreshTokenHash !== incomingHash) {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    console.error(`\n======================================================`);
    console.error(`[${timestamp}] [CRITICAL SECURITY ALERT] TOKEN REPLAY / COMPROMISE DETECTED!`);
    console.error(`  Admin ID: ${session.admin?.adminId}`);
    console.error(`  Session: ${sessionId}`);
    console.error(`  Action: Revoking entire token family for this administrator immediately!`);
    console.error(`======================================================\n`);

    // Invalidate all sessions for this admin
    await revokeAllSessionsForAdmin(session.admin._id, 'SECURITY_COMPROMISE_TOKEN_REUSE');
    return { success: false, error: 'Security Alert: Compromised session detected. All sessions revoked.' };
  }

  // Generate new rotated refresh token
  const newRawRefreshToken = `rft_${crypto.randomBytes(32).toString('hex')}`;
  session.refreshTokenHash = hashToken(newRawRefreshToken);
  session.lastActivityAt = new Date();
  await session.save();

  const newAccessToken = generateAccessToken(session.admin, sessionId);

  // Update Redis cache if active
  if (isRedisAvailable && redisClient) {
    try {
      await redisClient.del(`session:${sessionId}`);
    } catch (_) {}
  }

  return {
    success: true,
    newAccessToken,
    newRefreshToken: newRawRefreshToken,
  };
}

/**
 * Revoke a single session (Logout)
 */
async function revokeAdminSession(sessionId, reason = 'LOGOUT') {
  if (!sessionId) return;
  await AdminSession.updateOne({ sessionId }, { isRevoked: true, revokedAt: new Date(), revokedReason: reason });
  if (isRedisAvailable && redisClient) {
    try {
      await redisClient.del(`session:${sessionId}`);
    } catch (_) {}
  }
}

/**
 * Emergency Kill-Switch: Revoke ALL active sessions for an administrator across all devices
 */
async function revokeAllSessionsForAdmin(adminId, reason = 'EMERGENCY_GLOBAL_LOGOUT') {
  const sessions = await AdminSession.find({ admin: adminId, isRevoked: false });
  await AdminSession.updateMany(
    { admin: adminId, isRevoked: false },
    { isRevoked: true, revokedAt: new Date(), revokedReason: reason }
  );

  if (isRedisAvailable && redisClient) {
    try {
      for (const s of sessions) {
        await redisClient.del(`session:${s.sessionId}`);
      }
    } catch (_) {}
  }

  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.log(`[${timestamp}] [SECURITY NOTICE] All active sessions revoked for Admin [${adminId}] - Reason: ${reason}`);
}

module.exports = {
  createAdminSession,
  validateAdminSession,
  rotateRefreshToken,
  revokeAdminSession,
  revokeAllSessionsForAdmin,
  generateAccessToken,
  ADMIN_JWT_SECRET,
};
