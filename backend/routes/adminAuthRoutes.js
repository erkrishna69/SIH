const adminAuthController = require('../controllers/adminAuth.controller');
const { authenticateAdmin } = require('../middleware/authenticateAdmin.middleware');

/**
 * NIRIKSHAN - Dedicated Admin Authentication Route Module
 * File: backend/routes/adminAuthRoutes.js
 * Enforces strict input validation schemas and separate security boundaries.
 */
async function adminAuthRoutes(fastify, options) {
  // 1. Stage 1 Login (Email/ID + Password)
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['identifier', 'password'],
        properties: {
          identifier: { type: 'string', minLength: 3, maxLength: 100 },
          password: { type: 'string', minLength: 6, maxLength: 128 },
        },
        additionalProperties: false,
      },
    },
    handler: adminAuthController.login,
  });

  // 2. Stage 2 MFA Verification (TOTP or Recovery Code)
  fastify.post('/mfa/verify', {
    schema: {
      body: {
        type: 'object',
        required: ['challengeToken'],
        properties: {
          challengeToken: { type: 'string', minLength: 10 },
          totpCode: { type: 'string', minLength: 6, maxLength: 8 },
          recoveryCode: { type: 'string', minLength: 10, maxLength: 20 },
        },
        additionalProperties: false,
      },
    },
    handler: adminAuthController.verifyMfa,
  });

  // 3. MFA Enrollment / Onboarding Setup
  fastify.post('/mfa/setup', {
    schema: {
      body: {
        type: 'object',
        required: ['challengeToken'],
        properties: {
          challengeToken: { type: 'string', minLength: 10 },
        },
        additionalProperties: false,
      },
    },
    handler: adminAuthController.setupMfa,
  });

  // 4. Session Refresh with Token Rotation
  fastify.post('/refresh', adminAuthController.refresh);

  // 5. Logout Current Session (Protected)
  fastify.post('/logout', {
    preHandler: [authenticateAdmin],
    handler: adminAuthController.logout,
  });

  // 6. Emergency Kill-Switch: Logout All Devices (Protected)
  fastify.post('/logout-all', {
    preHandler: [authenticateAdmin],
    handler: adminAuthController.logoutAll,
  });

  // 7. Get Authenticated Profile & Session Telemetry (Protected)
  fastify.get('/me', {
    preHandler: [authenticateAdmin],
    handler: adminAuthController.getProfile,
  });
}

module.exports = adminAuthRoutes;
