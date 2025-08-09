const mongoose = require('mongoose');
require('dotenv').config();

async function listAllUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager');
    console.log('Connected to MongoDB');

    const User = require('../models/User');
    
    console.log('\n=== All Users in Database ===');
    const users = await User.find({}).select('name email role isActive createdAt');
    
    if (users.length === 0) {
      console.log('No users found in the database.');
    } else {
      console.table(users.map(user => ({
        Name: user.name,
        Email: user.email,
        Role: user.role,
        Active: user.isActive,
        'Created At': user.createdAt
      })));
    }
    
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
    
  } catch (error) {
    console.error('Error listing users:', error);
    process.exit(1);
  }
}

listAllUsers();
