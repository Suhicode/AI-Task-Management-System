// Debug script to identify server startup issues
console.log('=== Enhanced Debug Server ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Arch:', process.arch);
console.log('PID:', process.pid);

// 1. Track all process events
console.log('\n1. Setting up process event listeners...');
const processEvents = ['exit', 'beforeExit', 'uncaughtException', 'unhandledRejection', 
  'rejectionHandled', 'multipleResolves', 'warning', 'SIGTERM', 'SIGINT', 'SIGUSR1', 
  'SIGUSR2', 'SIGBREAK'];

processEvents.forEach(event => {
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
});

// 2. Load environment variables
console.log('\n2. Loading environment variables...');
try {
  require('dotenv').config();
  console.log('   - Environment variables loaded successfully');
  console.log('   - NODE_ENV:', process.env.NODE_ENV);
  console.log('   - PORT:', process.env.PORT);
  console.log('   - MONGODB_URI:', process.env.MONGODB_URI ? '*** (set but hidden) ***' : 'Not set');
  
  // Log any test-related environment variables
  const testVars = ['JEST_WORKER_ID', 'NODE_OPTIONS', 'CI', 'NODE_ENV'];
  console.log('\nEnvironment variables:');
  testVars.forEach(varName => {
    console.log(`   - ${varName}:`, process.env[varName] || 'Not set');
  });
  
} catch (error) {
  console.error('   - Error loading environment variables:', error.message);
  process.exit(1);
}

// 3. Track active connections
const activeConnections = new Set();

// 4. Override http.createServer to track connections
const http = require('http');
const originalCreateServer = http.createServer;
http.createServer = function() {
  const server = originalCreateServer.apply(this, arguments);
  
  server.on('connection', (conn) => {
    const key = `${conn.remoteAddress}:${conn.remotePort}`;
    activeConnections.add(conn);
    
    conn.on('close', () => {
      activeConnections.delete(conn);
      console.log(`Connection closed: ${key}. Active connections: ${activeConnections.size}`);
    });
    
    console.log(`New connection: ${key}. Active connections: ${activeConnections.size}`);
  });
  
  return server;
};

// 5. Check MongoDB connection
console.log('\n5. Testing MongoDB connection...');
const mongoose = require('mongoose');

// Set up MongoDB event listeners
const mongoEvents = ['connecting', 'connected', 'disconnected', 'reconnected', 'error'];
for (const event of mongoEvents) {
  mongoose.connection.on(event, (...args) => {
    console.log(`   - MongoDB ${event}:`, ...args);
    
    if (event === 'connected') {
      console.log('   - MongoDB connected successfully, starting Express...');
      startExpress();
    }
  });
}

// 6. Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';
const mongoOptions = {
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

console.log('   - Connecting to MongoDB...');
mongoose.connect(MONGODB_URI, mongoOptions).catch(err => {
  console.error('   - MongoDB connection failed:', err.message);
  process.exit(1);
});

// 7. Start Express server after MongoDB connection
function startExpress() {
  console.log('\n7. Starting Express server...');
  const express = require('express');
  const app = express();

  // Basic middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Simple route
  app.get('/', (req, res) => {
    console.log('Incoming request to /');
    res.send('Debug server is running');
  });

  // Add a keep-alive endpoint
  app.get('/keepalive', (req, res) => {
    console.log('Keep-alive ping received');
    res.json({
      status: 'alive',
      timestamp: new Date().toISOString(),
      pid: process.pid,
      activeConnections: activeConnections.size,
      activeHandles: process._getActiveHandles().length,
      activeRequests: process._getActiveRequests().length
    });
  });

  // Start server
  const PORT = process.env.PORT || 5001;
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('\n=== Server Started ===');
    console.log(`Server running on port ${PORT}`);
    console.log(`Process ID: ${process.pid}`);
    console.log(`Time: ${new Date().toISOString()}`);
    console.log('======================');
    
    // Log active handles after server starts
    console.log('\nActive handles after server start:');
    console.log('Active handles:', process._getActiveHandles().length);
    console.log('Active requests:', process._getActiveRequests().length);
    
    // Start keep-alive interval
    const keepAliveInterval = setInterval(() => {
      console.log('\n=== Server Status ===');
      console.log('Time:', new Date().toISOString());
      console.log('Active connections:', activeConnections.size);
      console.log('Active handles:', process._getActiveHandles().length);
      console.log('Active requests:', process._getActiveRequests().length);
      
      // Log memory usage
      const mem = process.memoryUsage();
      console.log('\nMemory Usage (MB):');
      console.log(`  RSS: ${(mem.rss / 1024 / 1024).toFixed(2)}`);
      console.log(`  Heap Total: ${(mem.heapTotal / 1024 / 1024).toFixed(2)}`);
      console.log(`  Heap Used: ${(mem.heapUsed / 1024 / 1024).toFixed(2)}`);
      console.log(`  External: ${(mem.external / 1024 / 1024).toFixed(2)}`);
    }, 10000);
    
    // Clean up interval on exit
    process.on('exit', () => {
      clearInterval(keepAliveInterval);
    });
  });

  // Track server connections
  server.on('connection', (socket) => {
    const key = `${socket.remoteAddress}:${socket.remotePort}`;
    console.log(`New connection: ${key}`);
    
    socket.on('close', () => {
      console.log(`Connection closed: ${key}`);
    });
  });

  // Error handling
  server.on('error', (error) => {
    console.error('Server error:', error);
  });

  // Handle graceful shutdown
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    
    // Stop accepting new connections
    server.close(() => {
      console.log('Server closed');
      
      // Close MongoDB connection
      mongoose.connection.close(false, () => {
        console.log('MongoDB connection closed');
        process.exit(0);
      });
    });
    
    // Force shutdown after timeout
    setTimeout(() => {
      console.error('Could not close connections in time, forcing shutdown');
      process.exit(1);
    }, 10000).unref();
  };
  
  // Handle termination signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Prevent process from exiting
  process.stdin.resume();
  
  console.log('\n=== Debug Server Ready ===');
  console.log('Press Ctrl+C to stop the server');
  console.log('===========================');
} 
