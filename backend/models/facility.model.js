const mongoose = require('mongoose');

/**
 * NIRIKSHAN - Facility Master Model
 * File: backend/models/facility.model.js
 * Stores premises details, GPS coordinates, geofence radius, and secure QR tokens.
 */
const FacilitySchema = new mongoose.Schema(
  {
    facilityCode: {
      type: String,
      required: [true, 'Facility code is mandatory'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Facility name is mandatory'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Facility category is mandatory'],
      trim: true,
      uppercase: true,
      index: true,
    },
    address: {
      type: String,
      required: true,
    },
    jurisdictionZone: {
      type: String,
      required: true,
      default: 'NORTH_ZONE',
      index: true,
    },
    // Geofencing Coordinates: GeoJSON Point [longitude, latitude]
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    // Maximum allowed geofence distance from premises center (meters)
    radiusMeters: {
      type: Number,
      default: 150,
    },
    // Cryptographic signature secret for physical QR Code (Hidden from select queries by default)
    qrSecret: {
      type: String,
      required: true,
      select: false,
    },
    // Public non-sensitive QR identifier encoded into the sticker
    qrPublicIdentifier: {
      type: String,
      default: function () {
        return `NIRIKSHAN-QR-${this.facilityCode || Date.now()}`;
      },
      index: true,
    },
    contactPerson: {
      name: { type: String, default: 'Facility In-charge' },
      phone: { type: String, default: '+91-0000000000' },
      designation: { type: String, default: 'Center Director' },
    },
    cctvCameras: [
      {
        cameraId: { type: String, required: true },
        locationName: { type: String, required: true }, // e.g. "Main Kitchen & Dining", "Front Entrance"
        cameraType: { type: String, enum: ['IP_CAMERA', 'DEMO'], default: 'DEMO' },
        streamProtocol: { type: String, enum: ['HLS', 'RTSP', 'WEBRTC'], default: 'HLS' },
        demoVideoUrl: { type: String, default: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
        status: { type: String, enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE'], default: 'ONLINE' },
        lastHeartbeat: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// 2dsphere index for geospatial queries
FacilitySchema.index({ location: '2dsphere' });

const Facility = mongoose.models.Facility || mongoose.model('Facility', FacilitySchema);

module.exports = Facility;
