require('dotenv').config();
const mongoose = require('mongoose');
const Facility = require('../models/facility.model');

async function updateRadius() {
  try {
    const mongoUri = process.env.MONGO_URI;
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    const facilities = await Facility.find({});
    console.log(`Found ${facilities.length} facilities.`);

    for (const fac of facilities) {
      const oldRadius = fac.radiusMeters;
      fac.radiusMeters = 150;
      await fac.save();
      console.log(`Updated facility [${fac.facilityCode}] (${fac.name}): ${oldRadius}m -> ${fac.radiusMeters}m`);
    }

    console.log('All facilities updated successfully to 150m.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error updating facility radius:', err);
    process.exit(1);
  }
}

updateRadius();
