console.log('=== Enhanced Minimal Express Server ===');
console.log('Node.js version:', process.version);
console.log('Process ID:', process.pid);
console.log('Command:', process.argv.join(' '));

// Track all process events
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
      
      // Log a stack trace to see where exit was called from
      console.log('Exit stack:');
      console.trace();
    }
  });
});

// Track unhandled rejections with more details
process.on('unhandledRejection', (reason, promise) => {
  console.error('\n=== UNHANDLED REJECTION ===');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
  
  if (reason instanceof Error) {
    console.error('Stack:', reason.stack);
  }
});

// Track uncaught exceptions with more details
process.on('uncaughtException', (error) => {
  console.error('\n=== UNCAUGHT EXCEPTION ===');
  console.error('Error:', error);
  console.error('Stack:', error.stack);
  
  // Don't exit immediately, let the server handle it
  // process.exit(1);
});

// Load environment variables
require('dotenv').config();

// Keep process alive and log state
const keepAlive = setInterval(() => {
  const mem = process.memoryUsage();
  console.log(`\n=== Process Status ===`);
  console.log('Time:', new Date().toISOString());
  console.log('Memory (MB):', {
    rss: (mem.rss / 1024 / 1024).toFixed(2),
    heapTotal: (mem.heapTotal / 1024 / 1024).toFixed(2),
    heapUsed: (mem.heapUsed / 1024 / 1024).toFixed(2),
    external: (mem.external / 1024 / 1024).toFixed(2)
  });
  logHandles();
}, 2000);

// Keep the process alive by holding a reference to the stdin stream
const keepAliveHandle = process.stdin;
keepAliveHandle.resume();

// Track all active connections
const activeConnections = new Set();

// Override server close to track connections
const originalCreateServer = require('http').createServer;
require('http').createServer = function() {
  const server = originalCreateServer.apply(this, arguments);
  
  // Track connections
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

// Track active handles in detail
function logHandles() {
  console.log('\n=== Active Handles ===');
  const handles = process._getActiveHandles();
  const requests = process._getActiveRequests();
  
  console.log(`Active handles (${handles.length}):`);
  handles.forEach((handle, i) => {
    const type = Object.prototype.toString.call(handle)
      .replace(/^\[object (.*)\]$/, '$1');
    
    let info = `  ${i + 1}. ${type}`;
    
    // Add more details for specific handle types
    if (handle.constructor && handle.constructor.name) {
      info += ` (${handle.constructor.name})`;
    }
    
    if (handle.address && typeof handle.address === 'function') {
      try {
        const addr = handle.address();
        if (addr && typeof addr === 'object') {
          info += ` on ${addr.address}:${addr.port}`;
        }
      } catch (e) {
        // Ignore errors in address() call
      }
    }
    
    console.log(info);
  });
  
  console.log(`\nActive requests (${requests.length}):`);
  requests.forEach((req, i) => {
    console.log(`  ${i + 1}. ${req.constructor.name}: ${req.method || 'unknown'}`);
  });
}

async function startServer() {
  try {
    console.log('\n1. Loading Express...');
    const express = require('express');
    const app = express();
    
    console.log('2. Loading Mongoose...');
    const mongoose = require('mongoose');
    
    // Basic route
    app.get('/', (req, res) => {
      res.send('Hello from minimal server!');
    });
    
    console.log('3. Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('4. MongoDB connected');
    
    // Load models
    console.log('5. Loading models...');
    const fs = require('fs');
    const path = require('path');
    const modelsPath = path.join(__dirname, 'models');
    
    fs.readdirSync(modelsPath)
      .filter(file => file.endsWith('.js') && file !== 'index.js')
      .forEach(file => {
        try {
          console.log(`   - Loading model: ${file}`);
          require(path.join(modelsPath, file));
        } catch (err) {
          console.error(`Error loading model ${file}:`, err);
        }
      });
    
    console.log('6. Starting HTTP server...');
    const PORT = process.env.PORT || 3000;
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n=== Server Started ===`);
      console.log(`Listening on port ${PORT}`);
      console.log(`Process ID: ${process.pid}`);
      console.log(`Time: ${new Date().toISOString()}`);
      console.log('======================');
    });
    
    // Error handling
    server.on('error', (error) => {
      console.error('Server error:', error);
    });
    
    // Log active handles after startup
    setTimeout(logHandles, 1000);
    
  } catch (error) {
    console.error('Failed to start server:', error);
    clearInterval(keepAlive);
    process.exit(1);
  }
}

// Track if we're already shutting down
let isShuttingDown = false;

// Handle graceful shutdown
function shutdown(exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  
  console.log('\n=== Shutting down... ===');
  clearInterval(keepAlive);
  
  // Close server if it exists
  if (server) {
    console.log('Closing HTTP server...');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(exitCode);
    });
    
    // Force exit after timeout
    setTimeout(() => {
      console.log('Forcing process exit...');
      process.exit(exitCode);
    }, 5000);
  } else {
    process.exit(exitCode);
  }
}

// Handle termination signals
['SIGINT', 'SIGTERM', 'SIGUSR2'].forEach(signal => {
  process.on(signal, () => {
    console.log(`\nReceived ${signal}, shutting down...`);
    shutdown(0);
  });
});

// Track if the beforeExit event is fired
process.on('beforeExit', (code) => {
  console.log('\n=== beforeExit event ===');
  console.log('Code:', code);
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
  
  // If we get here and the server isn't running, log a warning
  if (!server || !server.listening) {
    console.warn('WARNING: Server is not listening but process is about to exit!');
  }
  
  // Don't prevent exit, just log it
});

// Track server instance
let server;

// Start the server
startServer().then(s => {
  server = s;
  console.log('Server started successfully');
  
  // Log server info
  if (server && server.address()) {
    console.log('Server listening on:', server.address());
  }
  
  // Log all handles after server starts
  setTimeout(logHandles, 1000);
  
  // Prevent Node.js from exiting
  const keepAliveInterval = setInterval(() => {
    console.log('\n=== Server Keep-Alive ===');
    console.log('Active connections:', activeConnections.size);
    console.log('Active handles:', process._getActiveHandles().length);
    console.log('Active requests:', process._getActiveRequests().length);
    
    // Log active connections
    if (activeConnections.size > 0) {
      console.log('\nActive connection details:');
      let i = 1;
      for (const conn of activeConnections) {
        const remote = `${conn.remoteAddress}:${conn.remotePort}`;
        console.log(`  ${i++}. ${conn.constructor.name} - ${remote}`);
      }
    }
  }, 2000);
  
  // Clean up on exit
  process.on('exit', () => {
    clearInterval(keepAliveInterval);
    console.log('Cleaned up keep-alive interval');
  });
  
  // Add a simple HTTP endpoint to keep the connection alive
  const http = require('http');
  const keepAliveServer = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Keep-alive server is running');
  });
  
  keepAliveServer.listen(3000, '0.0.0.0', () => {
    console.log('Keep-alive server running on port 3000');
  });
  
}).catch(error => {
  console.error('Fatal error:', error);
  shutdown(1);
});

// Keep the process alive
process.on('beforeExit', (code) => {
  console.log('\n=== beforeExit event ===');
  console.log('Code:', code);
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
  
  // Prevent exit if we have active connections
  if (activeConnections.size > 0) {
    console.warn('Preventing exit - active connections exist');
    // Keep the process alive
    return false;
  }
  
  return true;
});

// Log when the process is about to exit
process.on('exit', (code) => {
  console.log('\n=== Process Exit ===');
  console.log('Exit code:', code);
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active connections:', activeConnections.size);
  
  // Force exit if we're still here after a delay
  setTimeout(() => {
    console.log('Forcing process exit');
    process.exit(code);
  }, 1000).unref();
});
