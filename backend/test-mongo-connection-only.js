console.log('=== Testing MongoDB Connection Only ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform, process.arch);

// Load environment variables
require('dotenv').config();

// Track process events
process.on('exit', (code) => {
  console.log(`Process exiting with code ${code}`);  
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Track active handles
function logHandles() {
  console.log('\nActive handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
}

// Keep process alive
setInterval(() => {
  logHandles();
}, 1000);

// Test MongoDB connection
async function testMongo() {
  console.log('\n=== Starting MongoDB Test ===');
  
  try {
    // Load mongoose
    console.log('Loading mongoose...');
    const mongoose = require('mongoose');
    
    // Configure mongoose
    mongoose.set('debug', true);
    
    // Connection events
    mongoose.connection.on('connecting', () => {
      console.log('MongoDB: Connecting...');
    });
    
    mongoose.connection.on('connected', () => {
      console.log('MongoDB: Connected');
      logHandles();
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB: Disconnected');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB Error:', err);
    });
    
    // Connect
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('MongoDB connected successfully');
    logHandles();
    
    // Keep the process alive
    console.log('Keeping process alive...');
    
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

// Start the test
testMongo().catch(console.error);
