/**
 * NIRIKSHAN - Role-Based Access Control (RBAC) Guard Middleware
 * File: backend/middleware/requireRole.middleware.js
 * Enforces role authorization on administrative and supervisory endpoints.
 */

/**
 * Returns a Fastify preHandler hook restricting access to specific roles.
 * @param {string[]} allowedRoles Array of permitted roles (e.g. ['ADMIN', 'SUPERVISOR'])
 */
function requireRole(allowedRoles = []) {
  return async function (request, reply) {
    if (!request.officer) {
      return reply.status(401).send({
        success: false,
        error: 'Authentication required prior to permission evaluation.',
      });
    }

    const currentRole =
      request.officer.role === 'INSPECTOR' ? 'OFFICER' : request.officer.role;

    // Normalizing role array check
    const normalizedAllowed = allowedRoles.map((r) =>
      r === 'INSPECTOR' ? 'OFFICER' : r
    );

    if (!normalizedAllowed.includes(currentRole) && currentRole !== 'SUPER_ADMIN') {
      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
      console.warn(`[${timestamp}] [RBAC 403] Officer ${request.officer?.officerId} (${currentRole}) lacks required role [${allowedRoles.join(',')}] for ${request.method} ${request.url}`);
      return reply.status(403).send({
        success: false,
        error: 'Access Denied: You do not possess the required administrative privileges to perform this action.',
        requiredRoles: allowedRoles,
        currentRole,
      });
    }
  };
}

module.exports = { requireRole };
