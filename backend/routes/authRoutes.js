const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * Authentication Routes for Fastify
 * File: backend/routes/authRoutes.js
 */
async function authRoutes(fastify, options) {
  // Public Route: Login with Officer ID + PIN
  fastify.post('/login', authController.loginWithCredentials);

  // Public Route: Login with Whitelisted Google Email
  fastify.post('/google', authController.loginWithGoogle);

  // Protected Route: Validate session & fetch current officer profile
  fastify.get('/me', { preHandler: [authenticate] }, async (request, reply) => {
    const officer = request.officer;
    return reply.status(200).send({
      success: true,
      officer: officer.toPublicProfile ? officer.toPublicProfile() : officer,
    });
  });

  // Health check for Auth service
  fastify.get('/status', async () => {
    return {
      service: 'Auth Service',
      status: 'Active',
      timestamp: new Date().toISOString(),
    };
  });
}

module.exports = authRoutes;
