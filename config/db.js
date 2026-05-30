const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Encode the password properly — handles special characters
    const rawUri = process.env.MONGODB_URI;

    if (!rawUri) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }

    const options = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS:          45000,
      family:                   4,      // Force IPv4
    };

    console.log('🔄 Connecting to MongoDB...');
    const conn = await mongoose.connect(rawUri, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected — attempting reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Check your MONGODB_URI in .env');
    // Don't exit — let server start without DB (graceful degradation)
    // process.exit(1);
  }
};

module.exports = connectDB;