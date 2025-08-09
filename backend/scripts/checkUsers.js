const mongoose = require('mongoose');
require('dotenv').config();

async function checkUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager');
    console.log('Connected to MongoDB');

    const User = require('../models/User');
    
    console.log('\nFetching all users...');
    const users = await User.find({});
    
    console.log(`\nFound ${users.length} users:`);
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}), Role: ${user.role}, Active: ${user.isActive}`);
    });
    
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();
