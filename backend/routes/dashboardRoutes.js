const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth.middleware');

async function dashboardRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.get('/stats', dashboardController.getDashboardStats);
}

module.exports = dashboardRoutes;
