/**
 * NIRIKSHAN - Granular Permission Guard Middleware
 * File: backend/middleware/requirePermission.middleware.js
 * Enforces least-privilege role and permission matrices on administrative endpoints.
 */
function requirePermission(requiredPermissions = []) {
  const perms = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];

  return async function (request, reply) {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    const admin = request.admin;

    if (!admin) {
      console.warn(`[${timestamp}] [PERMISSION ERROR] requirePermission invoked prior to authenticateAdmin.`);
      return reply.status(401).send({
        success: false,
        error: 'Authentication required prior to permission evaluation.',
      });
    }

    // SUPER_ADMIN has full bypass privileges
    if (admin.roles && admin.roles.includes('SUPER_ADMIN')) {
      return;
    }

    const adminPerms = admin.permissions || [];
    const hasAll = perms.every((p) => adminPerms.includes(p));

    if (!hasAll) {
      console.warn(
        `[${timestamp}] [PERMISSION DENIED 403] Admin ${admin.adminId} lacks required permissions [${perms.join(
          ', '
        )}] for ${request.method} ${request.url}`
      );
      return reply.status(403).send({
        success: false,
        error: 'Access Denied: You do not possess the required administrative permission to execute this operation.',
        requiredPermissions: perms,
      });
    }
  };
}

module.exports = { requirePermission };
