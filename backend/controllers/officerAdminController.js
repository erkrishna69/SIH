const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Officer = require('../models/officer.model');
const Inspection = require('../models/inspection.model');
const AuditLog = require('../models/auditLog.model');
const {
  uploadOfficerPhotoToCloudinary,
  deleteCloudinaryAsset,
} = require('../services/officerImage.service');

const sampleOfficers = [
  {
    id: '66d8f1e29c8e1a0012345678',
    officerId: 'ADMIN-2026-001',
    name: 'Director General Sharma',
    email: 'admin@nirikshan.gov.in',
    badgeNumber: 'HQ-ADMIN-01',
    jurisdictionZone: 'North Delhi',
    allowedJurisdictions: ['North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Central Delhi'],
    role: 'SUPER_ADMIN',
    dutyStatus: 'ON_DUTY',
    connectionStatus: 'ONLINE',
    lastSeenAt: new Date().toISOString(),
    avatar: null,
    isActive: true,
    activeTasksCount: 3,
  },
  {
    id: '66d8f1e29c8e1a0012345679',
    officerId: 'INSP-2026-004',
    name: 'Vikramjit Singh',
    email: 'vikram.singh@nirikshan.gov.in',
    badgeNumber: 'INSP-ND-04',
    jurisdictionZone: 'North Delhi',
    allowedJurisdictions: ['North Delhi'],
    role: 'OFFICER',
    dutyStatus: 'ON_DUTY',
    connectionStatus: 'ONLINE',
    lastSeenAt: new Date().toISOString(),
    avatar: null,
    isActive: true,
    activeTasksCount: 2,
  },
  {
    id: '66d8f1e29c8e1a0012345680',
    officerId: 'INSP-2026-009',
    name: 'Pooja Kashyap',
    email: 'pooja.kashyap@nirikshan.gov.in',
    badgeNumber: 'INSP-SD-09',
    jurisdictionZone: 'South Delhi',
    allowedJurisdictions: ['South Delhi'],
    role: 'OFFICER',
    dutyStatus: 'ON_DUTY',
    connectionStatus: 'IDLE',
    lastSeenAt: new Date(Date.now() - 3600000).toISOString(),
    avatar: null,
    isActive: true,
    activeTasksCount: 1,
  },
  {
    id: '66d8f1e29c8e1a0012345681',
    officerId: 'INSP-2026-012',
    name: 'Arun Mehra',
    email: 'arun.mehra@nirikshan.gov.in',
    badgeNumber: 'INSP-WD-12',
    jurisdictionZone: 'West Delhi',
    allowedJurisdictions: ['West Delhi'],
    role: 'OFFICER',
    dutyStatus: 'OFF_DUTY',
    connectionStatus: 'OFFLINE',
    lastSeenAt: new Date(Date.now() - 86400000).toISOString(),
    avatar: null,
    isActive: false,
    activeTasksCount: 0,
  },
];

/**
 * Helper: Create Audit Log entry for officer actions
 */
async function createOfficerAuditLog(request, action, officer, details = {}) {
  try {
    const actor = request.user || {};
    await AuditLog.create({
      actorId: actor._id || actor.id,
      actorOfficerId: actor.officerId || 'SYSTEM_ADMIN',
      actorRole: actor.role || 'ADMIN',
      action,
      resourceType: 'Officer',
      resourceId: officer._id,
      details: {
        officerId: officer.officerId,
        officerName: officer.name,
        ...details,
      },
      ipAddress: request.ip || '127.0.0.1',
      userAgent: request.headers['user-agent'] || 'NIRIKSHAN-Admin',
    });
  } catch (err) {
    console.warn('[AuditLog Warning]: Failed to log officer action:', err.message);
  }
}

/**
 * Helper: Atomically generate next unique Staff ID if not provided
 */
async function generateNextStaffId(role) {
  const prefix = role === 'ADMIN' ? 'ADMIN-2026' : role === 'SUPERVISOR' ? 'SUP-2026' : 'INSP-2026';
  
  // Find highest existing sequence with this prefix
  const regex = new RegExp(`^${prefix}-(\\d+)$`);
  const existing = await Officer.find({ officerId: regex }).select('officerId').lean();
  
  let maxSeq = 100;
  existing.forEach((o) => {
    const match = o.officerId.match(regex);
    if (match && match[1]) {
      const num = parseInt(match[1], 10);
      if (num > maxSeq) maxSeq = num;
    }
  });

  return `${prefix}-${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * GET /api/v1/admin/officers
 * Retrieve field officers and supervisors with active duty counts
 */
exports.getOfficersList = async (request, reply) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return reply.status(200).send({
        success: true,
        count: sampleOfficers.length,
        data: sampleOfficers,
      });
    }
    const { includeInactive } = request.query || {};
    const query = includeInactive === 'true' ? {} : { isActive: true };

    const officers = await Officer.find(query)
      .select('officerId name email badgeNumber jurisdictionZone allowedJurisdictions role dutyStatus connectionStatus lastSeenAt avatar isActive deactivatedAt')
      .sort({ name: 1 })
      .lean();

    // Aggregate active duties count
    const officerIds = officers.map((o) => o._id);
    const activeDuties = await Inspection.aggregate([
      {
        $match: {
          inspector: { $in: officerIds },
          status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
        },
      },
      {
        $group: {
          _id: '$inspector',
          count: { $sum: 1 },
        },
      },
    ]);

    const dutyMap = {};
    activeDuties.forEach((d) => {
      dutyMap[d._id.toString()] = d.count;
    });

    const formatted = officers.map((o) => ({
      id: o._id,
      officerId: o.officerId,
      name: o.name,
      email: o.email,
      badgeNumber: o.badgeNumber,
      jurisdictionZone: o.jurisdictionZone,
      allowedJurisdictions: o.allowedJurisdictions,
      role: o.role === 'INSPECTOR' ? 'OFFICER' : o.role,
      dutyStatus: o.dutyStatus,
      connectionStatus: o.connectionStatus,
      lastSeenAt: o.lastSeenAt,
      avatar: o.avatar || null,
      isActive: o.isActive !== false,
      deactivatedAt: o.deactivatedAt,
      activeTasksCount: dutyMap[o._id.toString()] || 0,
    }));

    return reply.status(200).send({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error('[officerAdminController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to retrieve officer directory.',
    });
  }
};

/**
 * GET /api/v1/admin/officers/:id
 * Retrieve detailed officer profile
 */
exports.getOfficerById = async (request, reply) => {
  try {
    const { id } = request.params;
    const officer = await Officer.findById(id).select('-pinHash').lean();

    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    const activeTasksCount = await Inspection.countDocuments({
      inspector: officer._id,
      status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
    });

    return reply.status(200).send({
      success: true,
      data: {
        ...officer,
        id: officer._id,
        activeTasksCount,
      },
    });
  } catch (error) {
    return reply.status(500).send({
      success: false,
      error: 'Failed to fetch officer details.',
    });
  }
};

/**
 * POST /api/v1/admin/officers
 * Register a new officer with role hierarchy validation
 */
exports.createOfficer = async (request, reply) => {
  try {
    const actorRole = request.user?.role || 'ADMIN';
    const {
      name,
      email,
      badgeNumber,
      jurisdictionZone,
      allowedJurisdictions,
      role = 'OFFICER',
      pin,
      staffId,
      avatar,
    } = request.body || {};

    // 1. Role Escalation Check
    if (actorRole === 'SUPERVISOR') {
      if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
        return reply.status(403).send({
          success: false,
          error: 'You are not authorized to assign the ADMIN role.',
        });
      }
    }

    // 2. Mandatory Fields Validation
    if (!name || !email || !badgeNumber || !jurisdictionZone) {
      return reply.status(400).send({
        success: false,
        error: 'Name, email, badge number, and jurisdiction zone are required.',
      });
    }

    if (!pin || pin.length < 4) {
      return reply.status(400).send({
        success: false,
        error: 'A secure temporary PIN (at least 4 digits) is required.',
      });
    }

    // 3. Uniqueness Check: Email and Badge
    const duplicate = await Officer.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { badgeNumber: badgeNumber.toUpperCase().trim() }],
    });

    if (duplicate) {
      const field = duplicate.email.toLowerCase() === email.toLowerCase().trim() ? 'Email address' : 'Badge number';
      return reply.status(400).send({
        success: false,
        error: `${field} is already registered to another officer.`,
      });
    }

    // 4. Staff ID Generation or Validation
    let assignedStaffId = staffId ? staffId.toUpperCase().trim() : null;
    if (assignedStaffId) {
      const existingId = await Officer.findOne({ officerId: assignedStaffId });
      if (existingId) {
        return reply.status(400).send({
          success: false,
          error: `Staff ID ${assignedStaffId} is already in use.`,
        });
      }
    } else {
      assignedStaffId = await generateNextStaffId(role);
    }

    // 5. Create Officer Record
    const newOfficer = new Officer({
      officerId: assignedStaffId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      pinHash: pin, // Pre-save hook hashes this with bcrypt
      badgeNumber: badgeNumber.toUpperCase().trim(),
      jurisdictionZone: jurisdictionZone.trim(),
      allowedJurisdictions: allowedJurisdictions || [jurisdictionZone.trim()],
      role,
      avatar: avatar && avatar.url ? { url: avatar.url, publicId: avatar.publicId } : undefined,
      mustChangePin: true,
      isActive: true,
      dutyStatus: 'OFF_DUTY',
      connectionStatus: 'OFFLINE',
    });

    await newOfficer.save();

    // 6. Audit Log
    await createOfficerAuditLog(request, 'OFFICER_CREATED', newOfficer, {
      role,
      badgeNumber: newOfficer.badgeNumber,
      jurisdictionZone: newOfficer.jurisdictionZone,
    });

    return reply.status(201).send({
      success: true,
      message: `Officer ${newOfficer.name} registered successfully.`,
      data: newOfficer.toPublicProfile(),
    });
  } catch (error) {
    console.error('[createOfficer ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: error.message || 'Failed to register field officer.',
    });
  }
};

/**
 * PUT /api/v1/admin/officers/:id
 * Update officer profile and permissions
 */
exports.updateOfficer = async (request, reply) => {
  try {
    const actorRole = request.user?.role || 'ADMIN';
    const { id } = request.params;
    const {
      name,
      badgeNumber,
      email,
      jurisdictionZone,
      allowedJurisdictions,
      role,
    } = request.body || {};

    const officer = await Officer.findById(id);
    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    // 1. Role Escalation Check
    if (actorRole === 'SUPERVISOR') {
      if (officer.role === 'ADMIN' || officer.role === 'SUPER_ADMIN') {
        return reply.status(403).send({
          success: false,
          error: 'Supervisors cannot modify an Administrator account.',
        });
      }
      if (role && (role === 'ADMIN' || role === 'SUPER_ADMIN')) {
        return reply.status(403).send({
          success: false,
          error: 'You are not authorized to promote to the ADMIN role.',
        });
      }
    }

    // 2. Prevent removing the last active ADMIN
    if (officer.role === 'ADMIN' && role && role !== 'ADMIN') {
      const adminCount = await Officer.countDocuments({ role: 'ADMIN', isActive: true });
      if (adminCount <= 1) {
        return reply.status(400).send({
          success: false,
          error: 'Cannot demote the last active system administrator.',
        });
      }
    }

    // 3. Duplicate checks if email or badge changed
    if (email && email.toLowerCase().trim() !== officer.email) {
      const emailDup = await Officer.findOne({ email: email.toLowerCase().trim(), _id: { $ne: officer._id } });
      if (emailDup) {
        return reply.status(400).send({
          success: false,
          error: 'Email is already taken by another officer.',
        });
      }
      officer.email = email.toLowerCase().trim();
    }

    if (badgeNumber && badgeNumber.toUpperCase().trim() !== officer.badgeNumber) {
      const badgeDup = await Officer.findOne({ badgeNumber: badgeNumber.toUpperCase().trim(), _id: { $ne: officer._id } });
      if (badgeDup) {
        return reply.status(400).send({
          success: false,
          error: 'Badge number is already taken by another officer.',
        });
      }
      officer.badgeNumber = badgeNumber.toUpperCase().trim();
    }

    const prevRole = officer.role;
    if (name) officer.name = name.trim();
    if (jurisdictionZone) officer.jurisdictionZone = jurisdictionZone.trim();
    if (allowedJurisdictions) officer.allowedJurisdictions = allowedJurisdictions;
    if (role) officer.role = role;

    await officer.save();

    // 4. Audit Log
    await createOfficerAuditLog(request, 'OFFICER_MODIFIED', officer, {
      previousRole: prevRole,
      newRole: officer.role,
      jurisdictionZone: officer.jurisdictionZone,
    });

    return reply.status(200).send({
      success: true,
      message: 'Officer profile updated successfully.',
      data: officer.toPublicProfile(),
    });
  } catch (error) {
    console.error('[updateOfficer ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to update officer profile.',
    });
  }
};

/**
 * POST /api/v1/admin/officers/:id/photo
 * Secure Cloudinary photo upload & old asset cleanup
 */
exports.uploadOfficerPhoto = async (request, reply) => {
  try {
    const actorRole = request.user?.role || 'ADMIN';
    const { id } = request.params;
    const { image } = request.body || {};

    if (!image) {
      return reply.status(400).send({
        success: false,
        error: 'No image data provided.',
      });
    }

    const officer = await Officer.findById(id);
    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    if (actorRole === 'SUPERVISOR' && (officer.role === 'ADMIN' || officer.role === 'SUPER_ADMIN')) {
      return reply.status(403).send({
        success: false,
        error: 'Supervisors cannot modify Administrator photos.',
      });
    }

    // 1. Upload new photo to Cloudinary
    const oldPublicId = officer.avatar?.publicId;
    const uploadResult = await uploadOfficerPhotoToCloudinary(image, officer.officerId);

    // 2. Update officer avatar in database
    officer.avatar = {
      url: uploadResult.url,
      publicId: uploadResult.publicId,
    };
    await officer.save();

    // 3. Clean up old asset from Cloudinary
    if (oldPublicId && oldPublicId !== uploadResult.publicId) {
      await deleteCloudinaryAsset(oldPublicId);
    }

    // 4. Audit Log
    await createOfficerAuditLog(request, 'OFFICER_PHOTO_UPLOADED', officer, {
      url: uploadResult.url,
    });

    return reply.status(200).send({
      success: true,
      message: 'Officer profile photograph uploaded successfully.',
      avatar: officer.avatar,
    });
  } catch (error) {
    console.error('[uploadOfficerPhoto ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: error.message || 'Failed to upload photograph.',
    });
  }
};

/**
 * POST /api/v1/admin/officers/:id/deactivate
 * Soft-deactivate an officer with assignment safeguards
 */
exports.deactivateOfficer = async (request, reply) => {
  try {
    const actorRole = request.user?.role || 'ADMIN';
    const { id } = request.params;

    const officer = await Officer.findById(id);
    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    // 1. Check supervisor privileges
    if (actorRole === 'SUPERVISOR' && (officer.role === 'ADMIN' || officer.role === 'SUPERVISOR')) {
      return reply.status(403).send({
        success: false,
        error: 'Supervisors cannot deactivate an Administrator or fellow Supervisor.',
      });
    }

    // 2. Check last active admin
    if (officer.role === 'ADMIN') {
      const activeAdminCount = await Officer.countDocuments({ role: 'ADMIN', isActive: true });
      if (activeAdminCount <= 1) {
        return reply.status(400).send({
          success: false,
          error: 'Cannot deactivate the last active system administrator.',
        });
      }
    }

    // 3. Active duties safeguard check!
    const activeTasksCount = await Inspection.countDocuments({
      inspector: officer._id,
      status: { $in: ['SCHEDULED', 'IN_PROGRESS'] },
    });

    if (activeTasksCount > 0) {
      return reply.status(400).send({
        success: false,
        error: `Cannot deactivate officer with ${activeTasksCount} active inspection assignment(s). Please reassign or cancel pending duties before deactivating.`,
        activeTasksCount,
      });
    }

    officer.isActive = false;
    officer.deactivatedAt = new Date();
    officer.deactivatedBy = request.user?._id || request.user?.id;
    officer.dutyStatus = 'OFF_DUTY';
    officer.connectionStatus = 'OFFLINE';

    await officer.save();

    // 4. Audit Log
    await createOfficerAuditLog(request, 'OFFICER_DEACTIVATED', officer);

    return reply.status(200).send({
      success: true,
      message: `Officer ${officer.name} (${officer.officerId}) has been safely deactivated.`,
    });
  } catch (error) {
    console.error('[deactivateOfficer ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to deactivate officer.',
    });
  }
};

/**
 * POST /api/v1/admin/officers/:id/reactivate
 * Restore a deactivated officer
 */
exports.reactivateOfficer = async (request, reply) => {
  try {
    const { id } = request.params;
    const officer = await Officer.findById(id);

    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    officer.isActive = true;
    officer.deactivatedAt = null;
    officer.deactivatedBy = null;

    await officer.save();

    await createOfficerAuditLog(request, 'OFFICER_REACTIVATED', officer);

    return reply.status(200).send({
      success: true,
      message: `Officer ${officer.name} (${officer.officerId}) has been reactivated.`,
    });
  } catch (error) {
    return reply.status(500).send({
      success: false,
      error: 'Failed to reactivate officer.',
    });
  }
};

/**
 * POST /api/v1/admin/officers/:id/reset-pin
 * Reset temporary PIN with mandatory first-login change
 */
exports.resetOfficerPin = async (request, reply) => {
  try {
    const actorRole = request.user?.role || 'ADMIN';
    const { id } = request.params;
    const { newPin } = request.body || {};

    if (!newPin || newPin.length < 4) {
      return reply.status(400).send({
        success: false,
        error: 'New PIN must be at least 4 characters/digits.',
      });
    }

    const officer = await Officer.findById(id);
    if (!officer) {
      return reply.status(404).send({
        success: false,
        error: 'Officer not found.',
      });
    }

    if (actorRole === 'SUPERVISOR' && (officer.role === 'ADMIN' || officer.role === 'SUPER_ADMIN')) {
      return reply.status(403).send({
        success: false,
        error: 'Supervisors cannot reset Administrator credentials.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    officer.pinHash = await bcrypt.hash(newPin, salt);
    officer.mustChangePin = true;

    await officer.save();

    // Audit Log (never logs plain PIN)
    await createOfficerAuditLog(request, 'OFFICER_PIN_RESET', officer);

    return reply.status(200).send({
      success: true,
      message: `Temporary PIN for ${officer.name} has been reset successfully.`,
    });
  } catch (error) {
    console.error('[resetOfficerPin ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to reset officer PIN.',
    });
  }
};
