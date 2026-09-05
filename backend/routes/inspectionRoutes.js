const inspectionController = require('../controllers/inspectionController');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/requireRole.middleware');
const { jurisdictionGuard } = require('../middleware/jurisdiction.middleware');

async function inspectionRoutes(fastify, options) {
  // Base Hook: Enforce JWT authentication across all endpoints
  fastify.addHook('preHandler', authenticate);

  // Field Officer Endpoints
  fastify.get('/assigned', inspectionController.getAssignedInspections);
  fastify.get('/completed', inspectionController.getCompletedInspections);
  fastify.post('/verify-presence', inspectionController.verifyPresence);
  fastify.post('/:id/submit', inspectionController.submitChecklist);
  fastify.post('/submit', inspectionController.submitChecklist);

  // Admin & Supervisory Management Endpoints
  fastify.get('/', {
    preHandler: [requireRole(['ADMIN', 'SUPERVISOR'])],
    handler: inspectionController.getAllInspections,
  });

  fastify.post('/', {
    preHandler: [requireRole(['ADMIN', 'SUPERVISOR']), jurisdictionGuard],
    handler: inspectionController.assignInspection,
  });

  fastify.post('/:id/cancel', {
    preHandler: [requireRole(['ADMIN', 'SUPERVISOR']), jurisdictionGuard],
    handler: inspectionController.cancelInspection,
  });
}

module.exports = inspectionRoutes;
