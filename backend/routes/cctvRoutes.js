const {
  getFacilityCameras,
  createStreamSession,
  registerEvidenceSnapshot,
} = require('../controllers/cctv.controller');

/**
 * NIRIKSHAN CCTV Routes Gateway
 * File: backend/routes/cctvRoutes.js
 */
async function cctvRoutes(fastify, options) {
  // Public / Officer Camera Catalog & Health Status
  fastify.get('/facilities/:facilityId/cameras', getFacilityCameras);

  // Authenticated Ephemeral Stream Session Generator
  fastify.post('/cameras/:cameraId/session', createStreamSession);

  // Cryptographic SHA-256 Evidence Logging
  fastify.post('/cameras/:cameraId/evidence', registerEvidenceSnapshot);
}

module.exports = cctvRoutes;
