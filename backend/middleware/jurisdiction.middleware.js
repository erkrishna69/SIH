const Facility = require('../models/facility.model');
const Officer = require('../models/officer.model');

/**
 * NIRIKSHAN - Jurisdiction Boundary Guard Middleware
 * File: backend/middleware/jurisdiction.middleware.js
 * Prevents supervisors and officers from accessing or mutating resources outside their regional boundaries.
 */
async function jurisdictionGuard(request, reply) {
  const officer = request.officer;
  if (!officer) return;

  // Central Administrators have full cross-jurisdiction authority
  const normalizedRole = officer.role === 'INSPECTOR' ? 'OFFICER' : officer.role;
  if (normalizedRole === 'ADMIN' || normalizedRole === 'SUPER_ADMIN') {
    return;
  }

  const allowedZones = officer.allowedJurisdictions && officer.allowedJurisdictions.length > 0
    ? officer.allowedJurisdictions
    : [officer.jurisdictionZone];

  if (allowedZones.includes('ALL')) {
    return;
  }

  // 1. Check Facility Boundary if facility ID is provided in body or params
  const facilityId = request.body?.facility || request.body?.facilityId || request.params?.facilityId;
  if (facilityId) {
    try {
      const facility = await Facility.findById(facilityId).select('jurisdictionZone name');
      if (facility && !allowedZones.includes(facility.jurisdictionZone)) {
        return reply.status(403).send({
          success: false,
          error: `Access Denied: Facility '${facility.name}' belongs to '${facility.jurisdictionZone}', which is outside your authorized jurisdiction.`,
        });
      }
    } catch (_) {}
  }

  // 2. Check Officer Boundary if assigning to an inspector
  const targetOfficerId = request.body?.inspector || request.body?.inspectorId;
  if (targetOfficerId) {
    try {
      const targetOfficer = await Officer.findById(targetOfficerId).select('jurisdictionZone name');
      if (targetOfficer && !allowedZones.includes(targetOfficer.jurisdictionZone)) {
        return reply.status(403).send({
          success: false,
          error: `Access Denied: Officer '${targetOfficer.name}' is assigned to '${targetOfficer.jurisdictionZone}', which is outside your authorized jurisdiction.`,
        });
      }
    } catch (_) {}
  }
}

module.exports = { jurisdictionGuard };
