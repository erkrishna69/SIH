require('dotenv').config();
const mongoose = require('mongoose');
const Facility = require('../models/facility.model');

async function updateFacilityCoordinates() {
  try {
    const mongoUri = process.env.MONGO_URI;
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    const targetLat = 28.557753229219294;
    const targetLng = 77.37453334765257;

    const facilities = await Facility.find({});
    console.log(`Found ${facilities.length} facility records.`);

    for (const fac of facilities) {
      const oldCoords = fac.location ? fac.location.coordinates : null;
      fac.location = {
        type: 'Point',
        coordinates: [targetLng, targetLat], // [longitude, latitude] in GeoJSON
      };
      await fac.save();
      console.log(`Updated facility [${fac.facilityCode}] (${fac.name}):`);
      console.log(`  Old Coords: ${JSON.stringify(oldCoords)}`);
      console.log(`  New Coords (GeoJSON [lng, lat]): [${targetLng}, ${targetLat}]`);
      console.log(`  Latitude: ${targetLat}, Longitude: ${targetLng}`);
    }

    console.log('Coordinates updated successfully in MongoDB Atlas.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error updating facility coordinates:', err);
    process.exit(1);
  }
}

updateFacilityCoordinates();
