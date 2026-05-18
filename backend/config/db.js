/**
 * MongoDB Atlas Connection Configuration
 * Uses Mongoose to connect to our cloud database.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('⏳ Connecting to MongoDB Atlas...');
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    console.log(`====================================================`);
    console.log(`❇️ MongoDB Connected Successfully!`);
    console.log(`📦 Database Host: ${conn.connection.host}`);
    console.log(`📂 Database Name: ${conn.connection.name}`);
    console.log(`====================================================`);
  } catch (error) {
    console.error(`❌ Database Connection Error: ${error.message}`);
    // Exit application process with failure code if connection fails
    process.exit(1);
  }
};

module.exports = connectDB;
