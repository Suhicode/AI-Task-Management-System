const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

async function cleanupTestTasks() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const Task = require('../models/Task');
    
    // First, list all tasks in the database
    console.log('\nCurrent tasks in the database:');
    const allTasks = await Task.find({}).select('title status assignedTo');
    console.table(allTasks);
    
    // Define test task titles to delete
    const testTaskTitles = [
      'Test Task 1',
      'Example Task',
      'Sample Task'
    ];

    console.log('\nSearching for test tasks...');
    const result = await Task.deleteMany({ 
      title: { $in: testTaskTitles }
    });

    console.log(`\nSuccessfully deleted ${result.deletedCount} test tasks`);
    
    // List remaining tasks
    if (result.deletedCount > 0) {
      console.log('\nRemaining tasks after cleanup:');
      const remainingTasks = await Task.find({}).select('title status assignedTo');
      console.table(remainingTasks);
    }
    
    // Close the connection
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
    
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
}

cleanupTestTasks();
