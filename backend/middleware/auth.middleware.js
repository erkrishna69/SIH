const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Login = require('../models/login');

/**
 * JWT Authentication Middleware for Fastify
 * Verifies Bearer token in the Authorization header and attaches the authenticated officer.
 */
async function authenticate(request, reply) {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn(`[${timestamp}] [AUTH 401] Missing/Malformed Bearer token on ${request.method} ${request.url}`);
      return reply.status(401).send({
        success: false,
        error: 'Access Denied: Missing or malformed Authorization token.',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'nirikshan_secure_jwt_token_key_2026_team_square_gov';

    const decoded = jwt.verify(token, secret);

    // If MongoDB is not connected, use decoded claims directly without database query
    if (mongoose.connection.readyState !== 1) {
      request.officer = {
        _id: decoded.id || '66d8f1e29c8e1a0012345678',
        officerId: decoded.officerId || 'ADMIN-2026-001',
        name: decoded.name || 'Director General Sharma',
        email: decoded.email || 'admin@nirikshan.gov.in',
        role: decoded.role || 'SUPER_ADMIN',
        badgeNumber: 'HQ-ADMIN-01',
        jurisdictionZone: 'North Delhi',
        isActive: true,
        toPublicProfile: function () {
          return this;
        },
      };
      return;
    }

    // Verify officer in MongoDB Atlas
    const officer = await Login.findById(decoded.id).select('-pinHash');

    if (!officer) {
      console.warn(`[${timestamp}] [AUTH 401] Account not found for token id ${decoded.id} on ${request.method} ${request.url}`);
      return reply.status(401).send({
        success: false,
        error: 'Invalid session: Officer account no longer exists.',
      });
    }

    if (!officer.isActive) {
      console.warn(`[${timestamp}] [AUTH 403] Account suspended (${officer.officerId}) on ${request.method} ${request.url}`);
      return reply.status(403).send({
        success: false,
        error: 'Account Suspended: Contact your Department Administrator.',
      });
    }

    // Attach verified officer profile to request
    request.officer = officer;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      console.warn(`[${timestamp}] [AUTH 401] Token expired on ${request.method} ${request.url}`);
      return reply.status(401).send({
        success: false,
        error: 'Authentication session expired. Please log in again.',
      });
    }
    console.warn(`[${timestamp}] [AUTH 401] Token verification failed (${error.message}) on ${request.method} ${request.url}`);
    return reply.status(401).send({
      success: false,
      error: 'Invalid authentication token.',
    });
  }
}

module.exports = { authenticate };
