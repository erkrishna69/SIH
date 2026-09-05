const adminController = require('../controllers/adminController');
const officerAdminController = require('../controllers/officerAdminController');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/requireRole.middleware');

async function adminRoutes(fastify, options) {
  // All administrative routes require JWT Authentication and ADMIN/SUPERVISOR role
  fastify.addHook('preHandler', authenticate);
  fastify.addHook('preHandler', requireRole(['ADMIN', 'SUPERVISOR']));

  fastify.get('/overview', adminController.getAdminOverview);
  fastify.get('/audit-logs', adminController.getAuditLogs);

  // Field Officer Management Routes
  fastify.get('/officers', officerAdminController.getOfficersList);
  fastify.post('/officers', officerAdminController.createOfficer);
  fastify.get('/officers/:id', officerAdminController.getOfficerById);
  fastify.put('/officers/:id', officerAdminController.updateOfficer);
  fastify.post('/officers/:id/photo', officerAdminController.uploadOfficerPhoto);
  fastify.post('/officers/:id/deactivate', officerAdminController.deactivateOfficer);
  fastify.post('/officers/:id/reactivate', officerAdminController.reactivateOfficer);
  fastify.post('/officers/:id/reset-pin', officerAdminController.resetOfficerPin);
}

module.exports = adminRoutes;
