const adminController = require('../controllers/adminController');
const officerAdminController = require('../controllers/officerAdminController');
const { authenticateAdmin } = require('../middleware/authenticateAdmin.middleware');

async function adminRoutes(fastify, options) {
  // All administrative routes require dedicated Admin JWT Authentication with MFA verification.
  // IMPORTANT: Do NOT use the officer authenticate middleware here — admin tokens are signed
  // with a separate ADMIN_JWT_SECRET and carry type: 'ADMIN_ACCESS'. Using officer middleware
  // would cause signature verification failures and wrong model lookups.
  fastify.addHook('preHandler', authenticateAdmin);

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
