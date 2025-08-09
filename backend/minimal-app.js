// Minimal Express server to test basic functionality
console.log('=== Starting Minimal Server ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform, process.arch);

// Keep the process alive with a simple interval
const keepAliveInterval = setInterval(() => {
  // This keeps the event loop busy
}, 1000);

// Clean up interval on exit
process.on('exit', () => {
  clearInterval(keepAliveInterval);
});

// Load environment variables
console.log('1. Loading environment variables...');
require('dotenv').config();
console.log('   - NODE_ENV:', process.env.NODE_ENV);
console.log('   - PORT:', process.env.PORT);
console.log('   - MONGODB_URI:', process.env.MONGODB_URI ? '*** (set but hidden) ***' : 'Not set');

// Load required modules
console.log('2. Loading required modules...');
const express = require('express');
console.log('   - express loaded');
const mongoose = require('mongoose');
console.log('   - mongoose loaded');

// Create Express app
console.log('3. Creating Express app...');
const app = express();

// Basic middleware
console.log('4. Setting up middleware...');
app.use(express.json());
console.log('   - express.json() middleware added');

// Test route
console.log('5. Setting up routes...');
app.get('/api/test', (req, res) => {
  console.log('Test route hit');
  res.json({ status: 'ok', message: 'Test route working' });
});
console.log('   - GET /api/test route added');

// Connect to MongoDB
console.log('6. Connecting to MongoDB...');
const mongoOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  family: 4,  // Use IPv4, skip trying IPv6
  maxPoolSize: 10,
  connectTimeoutMS: 10000,
  heartbeatFrequencyMS: 10000,  // Send a heartbeat every 10 seconds
  minHeartbeatFrequencyMS: 5000, // Minimum time between heartbeats
  serverMonitoring: true,
  retryWrites: true,
  w: 'majority'
};

console.log('   - Connection options:', JSON.stringify(mongoOptions, null, 2));

// Get the default connection
const db = mongoose.connection;

// Add event listeners for the MongoDB connection
db.on('connecting', () => {
  console.log('   - MongoDB connecting...');
});

db.on('connected', () => {
  console.log('   - MongoDB connected successfully');
});

db.on('open', () => {
  console.log('   - MongoDB connection is open');
});

db.on('disconnected', () => {
  console.log('   - MongoDB disconnected');
});

db.on('reconnected', () => {
  console.log('   - MongoDB reconnected');
});

db.on('error', (err) => {
  console.error('   - MongoDB connection error:', err);
  process.exit(1);
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager', mongoOptions)
.then(() => {
  console.log('7. MongoDB connected successfully');
  
  // Start the server
  const PORT = process.env.PORT || 5001;
  console.log(`8. Starting HTTP server on port ${PORT}...`);
  
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('\n=== SERVER STARTED SUCCESSFULLY ===');
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Server Time: ${new Date().toISOString()}`);
    console.log('Test the server with: curl http://localhost:5001/api/test');
    console.log('====================================');
    
    // Keep the process alive
    console.log('Server is running. Press Ctrl+C to stop.');
    
    // Log active connections
    server.on('connection', (socket) => {
      console.log('New connection from:', socket.remoteAddress);
    });
  });
  
  // Handle server errors
  server.on('error', (error) => {
    console.error('Server error:', error);
    process.exit(1);
  });
  
  // Keep the process alive
  server.keepAliveTimeout = 60000; // 60 seconds
  server.headersTimeout = 65000;   // 65 seconds (must be > keepAliveTimeout)
  
  // Add a simple ping route to test server responsiveness
  app.get('/ping', (req, res) => {
    res.json({ status: 'alive', timestamp: new Date().toISOString() });
  });
  
  // Log server info
  console.log('\n=== SERVER INFO ===');
  console.log('- Server address:', server.address());
  console.log('- Server timeout:', server.timeout);
  console.log('- Server keepAliveTimeout:', server.keepAliveTimeout);
  console.log('- Server headersTimeout:', server.headersTimeout);
  console.log('===================');
  
  // Keep the event loop busy with a simple interval
  const pingInterval = setInterval(() => {
    console.log('Server ping:', new Date().toISOString());
  }, 5000);
  
  // Clean up on server close
  server.on('close', () => {
    clearInterval(pingInterval);
    console.log('Server closed');
  });
  
  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
    
    // Force close after 5 seconds
    setTimeout(() => {
      console.error('Forcing server shutdown...');
      process.exit(1);
    }, 5000);
  });

  // Handle server errors
  server.on('error', (error) => {
    console.error('Server error:', error);
    process.exit(1);
  });

  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('\n=== UNHANDLED REJECTION ===');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
  
  // Log the full error stack if available
  if (reason instanceof Error) {
    console.error('Stack:', reason.stack);
  }
  
  // Don't exit in development to allow for debugging
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('\n=== UNCAUGHT EXCEPTION ===');
  console.error('Error name:', error.name);
  console.error('Error message:', error.message);
  console.error('Error code:', error.code);
  console.error('Error stack:', error.stack);
  
  // Don't exit in development to allow for debugging
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Handle process warnings
process.on('warning', (warning) => {
  console.warn('\n=== PROCESS WARNING ===');
  console.warn('Name:', warning.name);
  console.warn('Message:', warning.message);
  console.warn('Stack:', warning.stack);
  console.warn('Code:', warning.code);
});

// Log unhandled promise rejections that don't have a catch handler
process.on('rejectionHandled', (promise) => {
  console.warn('\n=== REJECTION HANDLED LATE ===');
  console.warn('Promise:', promise);
});

// Log when no more async operations are pending
process.on('beforeExit', (code) => {
  console.log('\n=== BEFORE EXIT ===');
  console.log('Process is about to exit with code:', code);
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
});

// Log when the process is about to exit
process.on('exit', (code) => {
  console.log(`\nProcess is about to exit with code: ${code}`);
});

console.log('\nServer initialization complete. Starting server...');
