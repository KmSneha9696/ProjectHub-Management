const mongoose = require('mongoose');

const connectDB = async (retryCount = 0) => {
  const maxRetries = 5;
  const retryDelay = 5000; // 5 seconds

  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    console.log(`🔄 Attempting MongoDB connection... (Attempt ${retryCount + 1}/${maxRetries})`);

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // Wait 10 seconds for server selection
      socketTimeoutMS: 45000,          // 45 seconds socket timeout
      maxPoolSize: 10,                 // Maintain up to 10 socket connections
      minPoolSize: 5,                  // Maintain a minimum of 5 connections
      maxIdleTimeMS: 30000,            // Close connections after 30s of inactivity
      heartbeatFrequencyMS: 10000,     // Send ping every 10s
    });

    console.log('✅ MongoDB Connected Successfully');
    console.log(`📡 Host: ${conn.connection.host}`);
    console.log(`📁 Database: ${conn.connection.name}`);
    console.log(`🔗 Connection State: ${conn.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    return conn;

  } catch (error) {
    console.error('❌ Connection Failed');
    console.error(`📋 Error Details:`);
    console.error(`   • Message: ${error.message}`);
    console.error(`   • Code: ${error.code || 'UNKNOWN'}`);
    console.error(`   • Name: ${error.name || 'ConnectionError'}`);

    if (error.message.includes('authentication failed')) {
      console.error('🔐 Authentication Issue: Check username/password in MONGODB_URI');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
      console.error('🌐 Network Issue: Check internet connection and MongoDB Atlas whitelist');
    } else if (error.message.includes('bad auth')) {
      console.error('🔑 Bad Authentication: Verify credentials and user permissions');
    }

    if (retryCount < maxRetries - 1) {
      console.log(`⏳ Retrying in ${retryDelay / 1000} seconds... (${maxRetries - retryCount - 1} attempts remaining)`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      return connectDB(retryCount + 1);
    } else {
      console.error(`💥 Failed to connect to MongoDB after ${maxRetries} attempts`);
      console.error('🔧 Troubleshooting steps:');
      console.error('   1. Check MONGODB_URI in .env file');
      console.error('   2. Verify MongoDB Atlas credentials');
      console.error('   3. Check network access/IP whitelist');
      console.error('   4. Ensure cluster is running');
      console.log('⚠️ Application will continue without database connection');
      return null;
    }
  }
};

// Graceful shutdown
const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('🛑 MongoDB connection closed gracefully');
  } catch (error) {
    console.error('❌ Error closing MongoDB connection:', error.message);
  }
};

module.exports = { connectDB, closeDB };
