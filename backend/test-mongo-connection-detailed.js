console.log('=== MongoDB Connection Test ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Arch:', process.arch);
console.log('PID:', process.pid);

// Load environment variables
require('dotenv').config();

// Track all process events
const processEvents = ['exit', 'beforeExit', 'uncaughtException', 'unhandledRejection'];
for (const event of processEvents) {
  process.on(event, (...args) => {
    console.log(`\n=== Process Event: ${event} ===`);
    console.log('Arguments:', args);
    
    if (event === 'exit') {
      console.log('Active handles:', process._getActiveHandles().length);
      console.log('Active requests:', process._getActiveRequests().length);
      console.log('Exit stack:');
      console.trace();
    }
  });
}

// Track unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.log('\n=== Unhandled Rejection ===');
  console.log('Reason:', reason);
  console.log('Stack:', reason.stack);
});

// Track uncaught exceptions
process.on('uncaughtException', (error) => {
  console.log('\n=== Uncaught Exception ===');
  console.log('Error:', error);
  console.log('Stack:', error.stack);
});

// Import mongoose
const mongoose = require('mongoose');

// Connection URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

// Connection options
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 60000,
  family: 4,
  maxPoolSize: 10,
  connectTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority'
};

console.log('\n=== MongoDB Connection Details ===');
console.log('URI:', MONGODB_URI);
console.log('Options:', JSON.stringify(options, null, 2));
console.log('Mongoose version:', mongoose.version);

// Set up event listeners
const mongoEvents = ['connecting', 'connected', 'disconnected', 'reconnected', 'error', 'close'];
for (const event of mongoEvents) {
  mongoose.connection.on(event, (...args) => {
    console.log(`\n=== MongoDB ${event} ===`);
    console.log('Arguments:', args);
    
    if (event === 'connected') {
      console.log('MongoDB connected successfully!');
      console.log('Host:', mongoose.connection.host);
      console.log('Port:', mongoose.connection.port);
      console.log('Database:', mongoose.connection.name);
    }
  });
}

// Keep the process alive
const keepAlive = setInterval(() => {
  console.log('\n=== Keep Alive ===');
  console.log('Time:', new Date().toISOString());
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
  
  // Log MongoDB connection state
  console.log('\nMongoDB Connection State:', mongoose.connection.readyState);
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  
  // Log memory usage
  const mem = process.memoryUsage();
  console.log('\nMemory Usage (MB):');
  console.log(`  RSS: ${(mem.rss / 1024 / 1024).toFixed(2)}`);
  console.log(`  Heap Total: ${(mem.heapTotal / 1024 / 1024).toFixed(2)}`);
  console.log(`  Heap Used: ${(mem.heapUsed / 1024 / 1024).toFixed(2)}`);
  console.log(`  External: ${(mem.external / 1024 / 1024).toFixed(2)}`);
}, 5000);

// Connect to MongoDB
console.log('\n=== Connecting to MongoDB... ===');

mongoose.connect(MONGODB_URI, options)
  .then(() => {
    console.log('\n=== MongoDB Connection Successful ===');
    console.log('MongoDB connected successfully!');
    console.log('Host:', mongoose.connection.host);
    console.log('Port:', mongoose.connection.port);
    console.log('Database:', mongoose.connection.name);
    
    // Keep the process running
    console.log('\n=== Test Running ===');
    console.log('Press Ctrl+C to stop the test');
    
    // Prevent the process from exiting
    process.stdin.resume();
  })
  .catch(err => {
    console.error('\n=== MongoDB Connection Failed ===');
    console.error('Error:', err);
    process.exit(1);
  });

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n=== Received SIGINT. Closing MongoDB connection... ===');
  clearInterval(keepAlive);
  
  mongoose.connection.close(false, () => {
    console.log('MongoDB connection closed.');
    process.exit(0);
  });
});
