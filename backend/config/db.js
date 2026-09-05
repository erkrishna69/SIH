const mongoose = require('mongoose');

// Disable query buffering so queries fail-fast or fallback immediately when disconnected
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nirikshan_db';
    
    console.log(`Connecting to MongoDB at: ${mongoURI}...`);

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('\nTip: If you do not have local MongoDB running:');
    console.log('1. Install MongoDB Community Server or MongoDB Compass, OR');
    console.log('2. Put your free MongoDB Atlas URI in backend/.env:');
    console.log('   MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/nirikshan_db\n');
    return null;
  }
};

module.exports = connectDB;
