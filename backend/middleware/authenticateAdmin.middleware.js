const jwt = require('jsonwebtoken');
const { validateAdminSession, ADMIN_JWT_SECRET } = require('../services/session.service');

/**
 * NIRIKSHAN - Dedicated Admin Authentication Middleware
 * File: backend/middleware/authenticateAdmin.middleware.js
 * Validates HttpOnly cookies or Bearer tokens against active Redis/MongoDB sessions.
 */
async function authenticateAdmin(request, reply) {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });

  try {
    let token = null;
    let sessionId = null;

    // 1. Check HttpOnly Cookie first (Bank-grade best practice)
    if (request.cookies && request.cookies.admin_session) {
      sessionId = request.cookies.admin_session;
    }

    // 2. Check Authorization Header fallback
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // If access token is provided, verify JWT signature and extract sessionId
    if (token) {
      try {
        const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
        if (decoded.type !== 'ADMIN_ACCESS') {
          console.warn(`[${timestamp}] [ADMIN AUTH 401] Rejected token type [${decoded.type}] on ${request.method} ${request.url}`);
          return reply.status(401).send({
            success: false,
            error: 'Authentication failed: Invalid token category for Admin Portal.',
          });
        }
        sessionId = decoded.sessionId;
      } catch (err) {
        console.warn(`[${timestamp}] [ADMIN AUTH 401] Access token verification failed: ${err.message} on ${request.method} ${request.url}`);
        return reply.status(401).send({
          success: false,
          error: 'Authentication session expired or invalid. Please log in again.',
        });
      }
    }

    if (!sessionId) {
      console.warn(`[${timestamp}] [ADMIN AUTH 401] Missing session cookie or Bearer token on ${request.method} ${request.url}`);
      return reply.status(401).send({
        success: false,
        error: 'Access Denied: Missing administrative credentials.',
      });
    }

    // 3. Validate Session State in Redis / MongoDB
    const validation = await validateAdminSession(sessionId);
    if (!validation.isValid) {
      console.warn(`[${timestamp}] [ADMIN AUTH 401] Session [${sessionId}] invalid: ${validation.reason} on ${request.method} ${request.url}`);
      return reply.status(401).send({
        success: false,
        error: `Session terminated: ${validation.reason}. Please re-authenticate.`,
      });
    }

    // 4. Ensure Multi-Factor Authentication has been completed
    if (!validation.session.isMfaVerified) {
      console.warn(`[${timestamp}] [ADMIN AUTH 403] Session [${sessionId}] has not verified MFA on ${request.method} ${request.url}`);
      return reply.status(403).send({
        success: false,
        error: 'Multi-Factor Authentication required to proceed.',
        requiresMfa: true,
      });
    }

    // Attach verified admin profile and session to request
    request.admin = validation.admin;
    request.session = validation.session;
  } catch (error) {
    console.error(`[${timestamp}] [ADMIN AUTH ERROR] Exception in auth middleware:`, error);
    return reply.status(500).send({
      success: false,
      error: 'Internal authentication service failure.',
    });
  }
}

module.exports = { authenticateAdmin };
