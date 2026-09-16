const facilityController = require('../controllers/facilityController');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/requireRole.middleware');
const { jurisdictionGuard } = require('../middleware/jurisdiction.middleware');

async function facilityRoutes(fastify, options) {
  // Public / Authenticated facility directory
  fastify.get('/', facilityController.getAllFacilities);
  fastify.get('/categories', facilityController.getDistinctCategories);
  fastify.get('/:code', facilityController.getFacilityByCode);

  // Administrative: Register new facility premises
  fastify.post('/', {
    preHandler: [authenticate, requireRole(['ADMIN', 'SUPERVISOR']), jurisdictionGuard],
    handler: facilityController.createFacility,
  });

  // Calibrate facility coordinates to live device GPS (accessible by logged in inspector/admin)
  fastify.post('/:code/sync-coords', {
    preHandler: [authenticate],
    handler: facilityController.syncFacilityCoordinates,
  });
}

module.exports = facilityRoutes;
