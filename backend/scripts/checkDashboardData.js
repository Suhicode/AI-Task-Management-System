const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

async function checkDashboardData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const User = require('../models/User');
    const Task = require('../models/Task');
    
    // 1. Check users in database
    console.log('\n=== Users in database ===');
    const users = await User.find({}).select('name email role isActive');
    console.table(users);
    
    // 2. Check tasks in database
    console.log('\n=== Tasks in database ===');
    const tasks = await Task.find({}).select('title status');
    console.table(tasks);
    
    // 3. Simulate dashboard stats
    console.log('\n=== Simulated Dashboard Stats ===');
    const totalUsers = await User.countDocuments();
    const totalTasks = await Task.countDocuments();
    const recentUsers = await User.find()
      .select('name email role isActive')
      .sort({ createdAt: -1 })
      .limit(5);
    
    console.log('Total Users:', totalUsers);
    console.log('Total Tasks:', totalTasks);
    console.log('\nRecent Users:');
    console.table(recentUsers);
    
    // Close the connection
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
    
  } catch (error) {
    console.error('Error checking dashboard data:', error);
    process.exit(1);
  }
}

checkDashboardData();
