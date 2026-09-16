const crypto = require('crypto');
const Facility = require('../models/facility.model');
const { logAuditEvent } = require('../services/audit.service');
const { emitToAdmins } = require('../realtime/socketManager');

/**
 * GET /api/v1/facilities
 * Retrieve list of all authorized facilities
 */
exports.getAllFacilities = async (request, reply) => {
  try {
    const { category, search } = request.query || {};
    const query = { isActive: true };

    if (category && category !== 'ALL') {
      query.category = category.toUpperCase();
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { facilityCode: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const facilities = await Facility.find(query).sort({ name: 1 });

    return reply.status(200).send({
      success: true,
      count: facilities.length,
      data: facilities,
    });
  } catch (error) {
    console.error('[facilityController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to fetch facilities from database.',
    });
  }
};

/**
 * GET /api/v1/facilities/:code
 * Retrieve a specific facility by its unique code
 */
exports.getFacilityByCode = async (request, reply) => {
  try {
    const { code } = request.params;
    const facility = await Facility.findOne({ facilityCode: code.toUpperCase() });

    if (!facility) {
      return reply.status(404).send({
        success: false,
        error: `Facility with code [${code}] not found in database.`,
      });
    }

    return reply.status(200).send({
      success: true,
      data: facility,
    });
  } catch (error) {
    console.error('[facilityController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Error retrieving facility details.',
    });
  }
};

/**
 * POST /api/v1/facilities
 * Register a new facility in the master directory
 */
exports.createFacility = async (request, reply) => {
  try {
    const {
      facilityCode,
      name,
      category,
      address,
      coordinates,
      radiusMeters,
      jurisdictionZone,
      contactPerson,
    } = request.body || {};

    if (!facilityCode || !name || !category || !address || !coordinates) {
      return reply.status(400).send({
        success: false,
        error: 'Missing mandatory fields: facilityCode, name, category, address, coordinates.',
      });
    }

    const cleanCode = facilityCode.trim().toUpperCase();
    const existing = await Facility.findOne({ facilityCode: cleanCode });
    if (existing) {
      return reply.status(409).send({
        success: false,
        error: `Facility with code [${cleanCode}] already exists.`,
      });
    }

    // Securely generate server-side QR secret token
    const generatedSecret = crypto.randomBytes(16).toString('hex');

    const facility = await Facility.create({
      facilityCode: cleanCode,
      name: name.trim(),
      category: category.toUpperCase(),
      address: address.trim(),
      jurisdictionZone: jurisdictionZone || 'NORTH_ZONE',
      location: {
        type: 'Point',
        coordinates: coordinates, // [longitude, latitude]
      },
      radiusMeters: radiusMeters ? parseInt(radiusMeters, 10) : 150,
      qrSecret: generatedSecret,
      contactPerson: contactPerson || {
        name: 'Facility Supervisor',
        phone: '+91-0000000000',
        designation: 'Premises In-charge',
      },
      isActive: true,
    });

    // Record Audit Trail
    if (request.officer) {
      await logAuditEvent({
        actor: request.officer,
        action: 'FACILITY_REGISTERED',
        resourceType: 'Facility',
        resourceId: facility._id,
        details: {
          facilityCode: cleanCode,
          name: facility.name,
          category: facility.category,
        },
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
      });
    }

    // Notify connected Admins
    emitToAdmins('FACILITY_CREATED', {
      facilityId: facility._id,
      facilityCode: cleanCode,
      name: facility.name,
      category: facility.category,
    });

    return reply.status(201).send({
      success: true,
      message: 'Facility registered successfully.',
      data: facility,
    });
  } catch (error) {
    console.error('[facilityController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to create facility record.',
    });
  }
};

/**
 * GET /api/v1/facilities/categories
 * Returns all default and custom registered facility categories
 */
exports.getDistinctCategories = async (request, reply) => {
  try {
    const defaultCategories = [
      'DE_ADDICTION',
      'OLD_AGE_HOME',
      'HOSTEL',
      'SCHOOL',
      'COMMERCIAL',
      'HOSPITAL',
      'FOOD_OUTLET',
    ];
    const dbCategories = await Facility.distinct('category');
    const combined = Array.from(new Set([...defaultCategories, ...dbCategories.filter(Boolean)]));
    return reply.status(200).send({
      success: true,
      data: combined,
    });
  } catch (error) {
    console.error('[facilityController ERROR]:', error);
    return reply.status(500).send({ success: false, error: 'Failed to retrieve categories.' });
  }
};

/**
 * POST /api/v1/facilities/:code/sync-coords
 * Aligns or calibrates a facility's GPS coordinates to the officer's device location
 */
exports.syncFacilityCoordinates = async (request, reply) => {
  try {
    const { code } = request.params;
    const { latitude, longitude } = request.body || {};

    if (latitude === undefined || longitude === undefined) {
      return reply.status(400).send({
        success: false,
        error: 'Latitude and longitude are required.',
      });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    let facility = await Facility.findOne({
      $or: [
        { facilityCode: code.toUpperCase() },
        { _id: code.match(/^[0-9a-fA-F]{24}$/) ? code : null },
      ].filter(Boolean),
    });

    if (!facility) {
      return reply.status(404).send({
        success: false,
        error: `Facility [${code}] not found.`,
      });
    }

    facility.location = {
      type: 'Point',
      coordinates: [lng, lat],
    };
    await facility.save();

    console.log(`[FACILITY GPS SYNC] Calibrated facility ${facility.facilityCode} to [${lng}, ${lat}]`);

    return reply.status(200).send({
      success: true,
      message: `Facility location synchronized to [${lat.toFixed(5)}, ${lng.toFixed(5)}].`,
      data: {
        facilityCode: facility.facilityCode,
        latitude: lat,
        longitude: lng,
        geofenceRadius: facility.radiusMeters,
      },
    });
  } catch (error) {
    console.error('[facilityController syncFacilityCoordinates ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Failed to synchronize facility coordinates.',
    });
  }
};

