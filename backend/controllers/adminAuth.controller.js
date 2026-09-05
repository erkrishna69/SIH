const crypto = require('crypto');
const AdminUser = require('../models/adminUser.model');
const {
  createAdminSession,
  rotateRefreshToken,
  revokeAdminSession,
  revokeAllSessionsForAdmin,
} = require('../services/session.service');
const {
  generateMfaSecret,
  verifyTotp,
  generateRecoveryCodes,
  verifyRecoveryCode,
} = require('../services/mfa.service');
const { logAuditEvent } = require('../services/audit.service');

// Ephemeral challenge cache for 3-minute stage 1 to stage 2 MFA transition
const ephemeralChallenges = new Map();

/**
 * Clean expired challenges every minute
 */
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of ephemeralChallenges.entries()) {
    if (data.expiresAt < now) {
      ephemeralChallenges.delete(token);
    }
  }
}, 60000);

/**
 * POST /api/v1/admin/auth/login
 * Stage 1: Validate Email/AdminID + Password and evaluate account lockout
 */
exports.login = async (request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  try {
    const { identifier, password } = request.body || {};

    if (!identifier || !password) {
      return reply.status(400).send({
        success: false,
        error: 'Identifier (Admin ID or Email) and Password are required.',
      });
    }

    const cleanId = identifier.trim();

    // Query admin user by adminId or email
    const admin = await AdminUser.findOne({
      $or: [{ adminId: cleanId.toUpperCase() }, { email: cleanId.toLowerCase() }],
    }).select('+passwordHash +mfaSecretEncrypted +mfaSecretIV +mfaSecretTag');

    if (!admin) {
      console.warn(`[${timestamp}] [SECURITY AUDIT] ADMIN_LOGIN_FAILED - Unknown identifier [${cleanId}] | IP: ${request.ip}`);
      return reply.status(401).send({
        success: false,
        error: 'Invalid credentials. Please verify your details.',
      });
    }

    if (admin.status !== 'ACTIVE') {
      console.warn(`[${timestamp}] [SECURITY AUDIT] REJECTED: Admin account [${admin.adminId}] is ${admin.status} | IP: ${request.ip}`);
      return reply.status(403).send({
        success: false,
        error: `Account ${admin.status.toLowerCase()}. Please contact system administration.`,
      });
    }

    // Check progressive account lockout
    if (admin.isLocked()) {
      const remainingMinutes = Math.ceil((admin.lockedUntil - new Date()) / 60000);
      console.error(`[${timestamp}] [SECURITY AUDIT] BLOCKED: Admin [${admin.adminId}] is locked. Remaining: ${remainingMinutes}m | IP: ${request.ip}`);
      return reply.status(423).send({
        success: false,
        error: `Account temporarily locked due to consecutive failed attempts. Please retry in ${remainingMinutes} minute(s).`,
        locked: true,
        remainingMinutes,
      });
    }

    // Validate password
    const isPasswordValid = await admin.matchPassword(password.trim());
    if (!isPasswordValid) {
      await admin.recordFailedAttempt();
      return reply.status(401).send({
        success: false,
        error: 'Invalid credentials. Please verify your details.',
      });
    }

    // Check if MFA is enabled and configured
    if (!admin.mfaSecretEncrypted) {
      // First-time MFA Onboarding Required
      const challengeToken = crypto.randomBytes(32).toString('hex');
      ephemeralChallenges.set(challengeToken, {
        adminId: admin._id,
        requiresSetup: true,
        expiresAt: Date.now() + 3 * 60 * 1000,
      });

      console.log(`[${timestamp}] [SECURITY AUDIT] FIRST_TIME_MFA_SETUP_REQUIRED for Admin [${admin.adminId}]`);
      return reply.status(200).send({
        success: true,
        mfaSetupRequired: true,
        challengeToken,
        message: 'Multi-Factor Authentication (TOTP) setup required.',
      });
    }

    // Stage 1 Success -> Issue 3-minute ephemeral MFA Challenge Token
    const challengeToken = crypto.randomBytes(32).toString('hex');
    ephemeralChallenges.set(challengeToken, {
      adminId: admin._id,
      requiresSetup: false,
      expiresAt: Date.now() + 3 * 60 * 1000,
    });

    console.log(`[${timestamp}] [SECURITY AUDIT] MFA_CHALLENGE_ISSUED for Admin [${admin.adminId}] | IP: ${request.ip}`);

    return reply.status(200).send({
      success: true,
      mfaRequired: true,
      challengeToken,
      message: 'Stage 1 verified. Please enter your 6-digit Authenticator code.',
    });
  } catch (error) {
    console.error(`[${timestamp}] [ADMIN LOGIN ERROR]:`, error);
    return reply.status(500).send({
      success: false,
      error: 'Authentication gateway temporarily unavailable.',
    });
  }
};

/**
 * POST /api/v1/admin/auth/mfa/verify
 * Stage 2: Verify 6-digit TOTP code or one-time backup recovery code
 */
exports.verifyMfa = async (request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  try {
    const { challengeToken, totpCode, recoveryCode } = request.body || {};

    if (!challengeToken) {
      return reply.status(400).send({
        success: false,
        error: 'Challenge token is mandatory.',
      });
    }

    const challenge = ephemeralChallenges.get(challengeToken);
    if (!challenge || challenge.expiresAt < Date.now()) {
      ephemeralChallenges.delete(challengeToken);
      console.warn(`[${timestamp}] [SECURITY AUDIT] MFA_CHALLENGE_EXPIRED | IP: ${request.ip}`);
      return reply.status(401).send({
        success: false,
        error: 'MFA challenge expired. Please restart login process.',
      });
    }

    const admin = await AdminUser.findById(challenge.adminId).select('+mfaSecretEncrypted +mfaSecretIV +mfaSecretTag');
    if (!admin) {
      return reply.status(401).send({ success: false, error: 'Administrator account not found.' });
    }

    let isMfaValid = false;
    let usedRecovery = false;

    if (totpCode) {
      isMfaValid = verifyTotp(
        totpCode,
        admin.mfaSecretEncrypted,
        admin.mfaSecretIV,
        admin.mfaSecretTag
      );
    } else if (recoveryCode) {
      isMfaValid = verifyRecoveryCode(recoveryCode, admin.recoveryCodes);
      if (isMfaValid) {
        usedRecovery = true;
        await admin.save();
        console.warn(`[${timestamp}] [SECURITY NOTICE] Admin [${admin.adminId}] authenticated using a ONE-TIME RECOVERY CODE.`);
      }
    }

    if (!isMfaValid) {
      console.warn(`[${timestamp}] [SECURITY AUDIT] MFA_VERIFICATION_FAILED for Admin [${admin.adminId}] | IP: ${request.ip}`);
      return reply.status(401).send({
        success: false,
        error: 'Invalid verification code. Please check your authenticator app.',
      });
    }

    // MFA Verification Succeeded -> Consume Challenge Token
    ephemeralChallenges.delete(challengeToken);

    // Reset login failures & save login metadata
    await admin.resetFailedAttempts(request.ip);

    // Create Authenticated Session with Redis + MongoDB
    const session = await createAdminSession(admin, request, true);

    // Set Secure HttpOnly Cookies
    reply.setCookie('admin_session', session.sessionId, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: session.expiresAt,
    });

    reply.setCookie('admin_refresh', session.rawRefreshToken, {
      path: '/api/v1/admin/auth',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: session.expiresAt,
    });

    // Record Security Audit Log
    await logAuditEvent({
      actor: { officerId: admin.adminId, name: admin.name, role: admin.roles[0] },
      action: 'ADMIN_LOGIN_SUCCESS',
      resourceType: 'AdminSession',
      resourceId: session.sessionDoc._id,
      details: {
        method: usedRecovery ? 'RECOVERY_CODE' : 'TOTP_AUTHENTICATOR',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
      },
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
    });

    console.log(`[${timestamp}] [SECURITY AUDIT] ADMIN_LOGIN_SUCCESS: Admin [${admin.adminId}] session created (${session.sessionId})`);

    return reply.status(200).send({
      success: true,
      message: 'Authentication successful. Bank-grade session active.',
      token: session.accessToken,
      admin: admin.toSafeProfile(),
    });
  } catch (error) {
    console.error(`[${timestamp}] [MFA VERIFY ERROR]:`, error);
    return reply.status(500).send({
      success: false,
      error: 'MFA verification service failure.',
    });
  }
};

/**
 * POST /api/v1/admin/auth/mfa/setup
 * Generates initial TOTP secret and QR code for enrollment
 */
exports.setupMfa = async (request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  try {
    const { challengeToken } = request.body || {};

    const challenge = ephemeralChallenges.get(challengeToken);
    if (!challenge || challenge.expiresAt < Date.now()) {
      return reply.status(401).send({
        success: false,
        error: 'MFA onboarding session expired. Please restart login.',
      });
    }

    const admin = await AdminUser.findById(challenge.adminId);
    if (!admin) {
      return reply.status(401).send({ success: false, error: 'Admin user not found.' });
    }

    const mfaData = await generateMfaSecret(admin.email);
    const { plainCodes, hashedCodes } = generateRecoveryCodes();

    // Persist encrypted secret and recovery codes
    admin.mfaSecretEncrypted = mfaData.encrypted.ciphertext;
    admin.mfaSecretIV = mfaData.encrypted.iv;
    admin.mfaSecretTag = mfaData.encrypted.authTag;
    admin.recoveryCodes = hashedCodes;
    admin.mfaEnabled = true;
    await admin.save();

    console.log(`[${timestamp}] [SECURITY AUDIT] MFA_SECRET_ENROLLED for Admin [${admin.adminId}]`);

    return reply.status(200).send({
      success: true,
      message: 'MFA Secret generated. Scan QR code in Google Authenticator or Authy.',
      qrCode: mfaData.qrCodeDataUrl,
      secretManualEntry: mfaData.secretBase32,
      recoveryCodes: plainCodes,
    });
  } catch (error) {
    console.error(`[${timestamp}] [MFA SETUP ERROR]:`, error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to initialize MFA enrollment.',
    });
  }
};

/**
 * POST /api/v1/admin/auth/refresh
 * Rotates refresh token and issues new access token
 */
exports.refresh = async (request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  try {
    const sessionId = request.cookies?.admin_session || request.body?.sessionId;
    const refreshToken = request.cookies?.admin_refresh || request.body?.refreshToken;

    if (!sessionId || !refreshToken) {
      return reply.status(401).send({
        success: false,
        error: 'Missing session refresh tokens.',
      });
    }

    const result = await rotateRefreshToken(sessionId, refreshToken);
    if (!result.success) {
      console.warn(`[${timestamp}] [REFRESH FAILED] Session [${sessionId}] - ${result.error}`);
      reply.clearCookie('admin_session', { path: '/' });
      reply.clearCookie('admin_refresh', { path: '/api/v1/admin/auth' });
      return reply.status(401).send({
        success: false,
        error: result.error,
      });
    }

    // Set updated refresh cookie
    reply.setCookie('admin_refresh', result.newRefreshToken, {
      path: '/api/v1/admin/auth',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return reply.status(200).send({
      success: true,
      token: result.newAccessToken,
    });
  } catch (error) {
    console.error(`[${timestamp}] [SESSION REFRESH ERROR]:`, error);
    return reply.status(500).send({
      success: false,
      error: 'Session refresh failed.',
    });
  }
};

/**
 * POST /api/v1/admin/auth/logout
 * Revokes current session
 */
exports.logout = async (request, reply) => {
  try {
    const sessionId = request.cookies?.admin_session || request.session?.sessionId;
    if (sessionId) {
      await revokeAdminSession(sessionId, 'USER_INITIATED_LOGOUT');
    }

    reply.clearCookie('admin_session', { path: '/' });
    reply.clearCookie('admin_refresh', { path: '/api/v1/admin/auth' });

    return reply.status(200).send({
      success: true,
      message: 'Session revoked successfully.',
    });
  } catch (error) {
    return reply.status(500).send({ success: false, error: 'Logout failed.' });
  }
};

/**
 * POST /api/v1/admin/auth/logout-all
 * Emergency Kill-Switch: Revoke all active sessions for this admin across all devices
 */
exports.logoutAll = async (request, reply) => {
  try {
    const adminId = request.admin?._id;
    if (!adminId) {
      return reply.status(401).send({ success: false, error: 'Authentication required.' });
    }

    await revokeAllSessionsForAdmin(adminId, 'ADMIN_INITIATED_GLOBAL_KILL_SWITCH');

    reply.clearCookie('admin_session', { path: '/' });
    reply.clearCookie('admin_refresh', { path: '/api/v1/admin/auth' });

    return reply.status(200).send({
      success: true,
      message: 'All active sessions across all devices have been terminated.',
    });
  } catch (error) {
    return reply.status(500).send({ success: false, error: 'Global session revocation failed.' });
  }
};

/**
 * GET /api/v1/admin/auth/me
 * Returns verified admin profile and session telemetry
 */
exports.getProfile = async (request, reply) => {
  return reply.status(200).send({
    success: true,
    admin: request.admin.toSafeProfile(),
    session: {
      sessionId: request.session.sessionId,
      isMfaVerified: request.session.isMfaVerified,
      lastActivityAt: request.session.lastActivityAt,
    },
  });
};
