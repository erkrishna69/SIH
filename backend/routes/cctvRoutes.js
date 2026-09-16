const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/requireRole.middleware');
const {
  getFacilityCameras,
  createStreamSession,
  registerEvidenceSnapshot,
} = require('../controllers/cctv.controller');

/**
 * NIRIKSHAN CCTV Routes Gateway
 * File: backend/routes/cctvRoutes.js
 * Restricts Live Surveillance exclusively to Authorized Command Center Administrators and Supervisors.
 */
async function cctvRoutes(fastify, options) {
  // Enforce Command Center Authorization (ADMIN and SUPERVISOR only)
  fastify.addHook('preHandler', authenticate);
  fastify.addHook('preHandler', requireRole(['ADMIN', 'SUPERVISOR']));

  // Camera Catalog & Health Status
  fastify.get('/facilities/:facilityId/cameras', getFacilityCameras);

  // Authenticated Ephemeral Stream Session Generator
  fastify.post('/cameras/:cameraId/session', createStreamSession);

  // Cryptographic SHA-256 Evidence Logging
  fastify.post('/cameras/:cameraId/evidence', registerEvidenceSnapshot);
}

module.exports = cctvRoutes;

