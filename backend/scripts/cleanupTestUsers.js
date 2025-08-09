const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

async function cleanupTestUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const User = require('../models/User');
    
    // First, list all users in the database
    console.log('\nCurrent users in the database:');
    const allUsers = await User.find({}).select('name email role isActive');
    console.table(allUsers);
    
    // Define test user emails to delete
    const testUserEmails = [
      'john@example.com',
      'jane@example.com',
      'mike@example.com'
    ];

    console.log('\nSearching for test users...');
    const result = await User.deleteMany({ 
      email: { $in: testUserEmails }
    });

    console.log(`\nSuccessfully deleted ${result.deletedCount} test users`);
    
    // List remaining users
    if (result.deletedCount > 0) {
      console.log('\nRemaining users after cleanup:');
      const remainingUsers = await User.find({}).select('name email role isActive');
      console.table(remainingUsers);
    }
    
    // Close the connection
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
    
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
}

cleanupTestUsers();
