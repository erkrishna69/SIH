const crypto = require('crypto');
const mongoose = require('mongoose');
const Facility = require('../models/facility.model');
const { logAuditEvent } = require('../services/audit.service');
const { emitToAdmins } = require('../realtime/socketManager');

const sampleFacilities = [
  {
    _id: '66d8f1e29c8e1a0012345601',
    facilityCode: 'FAC-DL-001',
    name: 'Apex Care Rehabilitation Center',
    category: 'DE_ADDICTION',
    jurisdictionZone: 'South Delhi',
    address: 'Plot 14, Okhla Industrial Area Phase III, New Delhi',
    latitude: 28.5355,
    longitude: 77.2731,
    geoFenceRadiusMeters: 150,
    contactPerson: 'Dr. Ramesh Chandra',
    contactPhone: '+91 98112 34567',
    isActive: true,
    riskScore: 24,
    lastInspectionDate: new Date('2026-08-28T10:30:00Z'),
  },
  {
    _id: '66d8f1e29c8e1a0012345602',
    facilityCode: 'FAC-DL-002',
    name: 'Shanti Old Age Home & Senior Sanctuary',
    category: 'OLD_AGE_HOME',
    jurisdictionZone: 'North Delhi',
    address: 'Sector 19, Rohini, New Delhi',
    latitude: 28.7158,
    longitude: 77.1265,
    geoFenceRadiusMeters: 100,
    contactPerson: 'Smt. Sunita Verma',
    contactPhone: '+91 98710 98765',
    isActive: true,
    riskScore: 48,
    lastInspectionDate: new Date('2026-09-01T14:15:00Z'),
  },
  {
    _id: '66d8f1e29c8e1a0012345603',
    facilityCode: 'FAC-DL-003',
    name: 'Hope Children Welfare Home',
    category: 'CHILD_CARE',
    jurisdictionZone: 'East Delhi',
    address: 'Pocket B, Mayur Vihar Phase II, New Delhi',
    latitude: 28.6129,
    longitude: 77.3012,
    geoFenceRadiusMeters: 120,
    contactPerson: 'Fr. Matthew Joseph',
    contactPhone: '+91 99100 11223',
    isActive: true,
    riskScore: 78,
    lastInspectionDate: new Date('2026-08-15T11:00:00Z'),
  },
  {
    _id: '66d8f1e29c8e1a0012345604',
    facilityCode: 'FAC-DL-004',
    name: 'Samarpan Special Ability Center',
    category: 'DIVYANGJAN',
    jurisdictionZone: 'West Delhi',
    address: 'Block C, Janakpuri District Centre, New Delhi',
    latitude: 28.6219,
    longitude: 77.0878,
    geoFenceRadiusMeters: 100,
    contactPerson: 'Anand Prakash',
    contactPhone: '+91 98990 44556',
    isActive: true,
    riskScore: 18,
    lastInspectionDate: new Date('2026-09-03T09:45:00Z'),
  },
];

/**
 * GET /api/v1/facilities
 * Retrieve list of all authorized facilities
 */
exports.getAllFacilities = async (request, reply) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return reply.status(200).send({
        success: true,
        count: sampleFacilities.length,
        data: sampleFacilities,
      });
    }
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

