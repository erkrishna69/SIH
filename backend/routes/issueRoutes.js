const issueController = require('../controllers/issueController');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/requireRole.middleware');

async function issueRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.get('/', issueController.getAllIssues);
  fastify.post('/', issueController.reportIssue);
  fastify.patch('/:id/status', {
    preHandler: [requireRole(['ADMIN', 'SUPERVISOR'])],
    handler: issueController.updateIssueStatus,
  });
}

module.exports = issueRoutes;
