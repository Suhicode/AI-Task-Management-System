// Track process exits
const exitHandlers = [];

// Add exit handler
const onExit = (callback) => {
  exitHandlers.push(callback);
};

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('\n=== UNHANDLED REJECTION ===');
  console.error('Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
  // Don't exit immediately, let the normal exit handler run
});

process.on('uncaughtException', (error) => {
  console.error('\n=== UNCAUGHT EXCEPTION ===');
  console.error('Error:', error);
  // Don't exit immediately, let the normal exit handler run
});

// Track process exits
process.on('exit', (code) => {
  console.log(`\n=== Process exiting with code ${code} ===`);
  console.log('Exit stack:', new Error().stack);
  
  // Run all exit handlers
  exitHandlers.forEach(handler => {
    try {
      handler();
    } catch (e) {
      console.error('Error in exit handler:', e);
    }
  });
});

// Track uncaught exceptions after our handlers
process.on('uncaughtExceptionMonitor', (error, origin) => {
  console.error('\n=== UNCAUGHT EXCEPTION MONITOR ===');
  console.error('Origin:', origin);
  console.error('Error:', error);
});

console.log('1. Starting server initialization...');

// Load environment variables first
console.log('2. Loading environment variables...');
require('dotenv').config();
console.log('   - NODE_ENV:', process.env.NODE_ENV);
console.log('   - PORT:', process.env.PORT);

// Load required modules one by one to identify which one fails
const loadModule = (name, path) => {
  try {
    const module = require(path);
    console.log(`✓ ${name} loaded`);
    return module;
  } catch (error) {
    console.error(`\n❌ Error loading ${name}:`);
    console.error(error.stack || error);
    process.exit(1);
  }
};

console.log('3. Loading modules...');
const express = loadModule('Express', 'express');
const cors = loadModule('CORS', 'cors');
const mongoose = loadModule('Mongoose', 'mongoose');
const morgan = loadModule('Morgan', 'morgan');
const path = loadModule('Path', 'path');
const fs = loadModule('FS', 'fs');
const helmet = loadModule('Helmet', 'helmet');
const compression = loadModule('Compression', 'compression');
const mongoSanitize = loadModule('Mongo Sanitize', 'express-mongo-sanitize');
const xss = loadModule('XSS Clean', 'xss-clean');
const hpp = loadModule('HPP', 'hpp');
const rateLimit = loadModule('Rate Limit', 'express-rate-limit');
console.log('All modules loaded successfully');

// Route files - load with error handling
let auth, tasks, analytics, admin;
console.log('\nLoading routes...');

try {
  console.log('  - Loading auth routes...');
  auth = require('./routes/auth');
  console.log('    ✓ Auth routes loaded');
} catch (error) {
  console.error('❌ Error loading auth routes:', error);
  process.exit(1);
}

try {
  console.log('  - Loading task routes...');
  tasks = require('./routes/tasks');
  console.log('    ✓ Task routes loaded');
} catch (error) {
  console.error('❌ Error loading task routes:', error);
  process.exit(1);
}

try {
  console.log('  - Loading analytics routes...');
  analytics = require('./routes/analytics');
  console.log('    ✓ Analytics routes loaded');
} catch (error) {
  console.error('❌ Error loading analytics routes:', error);
  process.exit(1);
}

try {
  console.log('  - Loading admin routes...');
  admin = require('./routes/admin');
  console.log('    ✓ Admin routes loaded');
} catch (error) {
  console.error('❌ Error loading admin routes:', error);
  process.exit(1);
}

console.log('✓ All routes loaded successfully');

// Create Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(compression());
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use(limiter);

// Body parser
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure static file serving
const publicDir = path.resolve(__dirname, 'public');
const uploadsDir = path.resolve(publicDir, 'uploads');
const avatarsDir = path.resolve(uploadsDir, 'avatars');

// Ensure directories exist with proper permissions (777 for uploads)
const ensureDirectoryExists = (dir) => {
  try {
    if (!fs.existsSync(dir)) {
      console.log(`Creating directory: ${dir}`);
      fs.mkdirSync(dir, { recursive: true, mode: 0o777 });
      console.log(`Directory created: ${dir}`);
    } else {
      console.log(`Directory exists: ${dir}`);
    }
    
    // Ensure directory is writable
    const testFile = path.join(dir, '.writetest');
    fs.writeFileSync(testFile, 'test');
    fs.unlinkSync(testFile);
    console.log(`Directory is writable: ${dir}`);
    return true;
  } catch (err) {
    console.error(`Error with directory ${dir}:`, err.message);
    console.error('Full error:', err);
    return false;
  }
};

// Create necessary directories
[publicDir, uploadsDir, avatarsDir].forEach(ensureDirectoryExists);

// Serve static files with proper headers
const staticOptions = {
  setHeaders: function(res, path) {
    // Set CORS headers for static files
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // Set cache control for static assets
    if (path.endsWith('.js') || path.endsWith('.css') || path.endsWith('.png') || path.endsWith('.jpg') || path.endsWith('.jpeg') || path.endsWith('.gif') || path.endsWith('.svg') || path.endsWith('.ico')) {
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.set('Cache-Control', 'no-store');
    }
  }
};

// Serve static files from public directory
console.log(`Serving static files from: ${publicDir}`);
app.use(express.static(publicDir, staticOptions));

// CORS configuration - more permissive for development
const corsOptions = {
  origin: (origin, callback) => {
    // In development, allow all origins and log them
    console.log('CORS request from origin:', origin || 'no origin');
    
    // Always allow in development mode or when no origin is provided (like Postman)
    if (process.env.NODE_ENV === 'development' || !origin) {
      console.log('Allowing request in development mode');
      return callback(null, true);
    }
    
    // In production, only allow specific origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      'https://aitaskmanager.com',
      'http://localhost:5001',  // Common React dev server port
      'http://127.0.0.1:5001'   // Common React dev server port
    ];
    
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      console.log('CORS allowing request from origin:', origin);
      return callback(null, true);
    } else {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      console.warn('CORS blocked request from origin:', origin);
      return callback(new Error(msg), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token', 'Accept', 'Origin', 'X-Requested-With', 'Cache-Control', 'Pragma', 'Expires'],
  exposedHeaders: ['Content-Type', 'Authorization', 'x-auth-token', 'Cache-Control', 'Pragma', 'Expires'],
  optionsSuccessStatus: 204,
  preflightContinue: false
};

// Enable CORS for all routes
app.use(cors(corsOptions));

// Handle preflight requests for all routes
app.options('*', cors(corsOptions));

// Add explicit headers for all responses
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,PATCH,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-auth-token');
  next();
});

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount routers
app.use('/api/auth', auth);
app.use('/api/tasks', tasks);
app.use('/api/analytics', analytics);
app.use('/api/admin', admin);

// Import error handler
const errorHandler = require('./middleware/errorHandler');

// Error handling middleware - must be after all other middleware and routes
app.use(errorHandler);

// 404 handler - must be after all routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Can't find ${req.originalUrl} on this server!`
    }
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error stack:', err.stack);
  
  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token',
      details: err.message
    });
  }
  
  // Handle validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: messages
    });
  }
  
  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: 'Duplicate field value entered',
      details: 'This value is already in use.'
    });
  }
  
  // Handle Mongoose cast errors (e.g., invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Resource not found',
      details: `Invalid ${err.path}: ${err.value}`
    });
  }
  
  // Default error handling
  const statusCode = err.statusCode || 500;
  const errorMessage = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    error: errorMessage,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-task-manager';
// MongoDB connection options
const mongoOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000,  // Increased timeout
  socketTimeoutMS: 60000,           // Increased socket timeout
  family: 4,                        // Use IPv4, skip trying IPv6
  maxPoolSize: 10,                  // Maximum number of connections in the connection pool
  connectTimeoutMS: 10000,          // How long the MongoDB driver will wait before giving up initial connection
  retryWrites: true,
  w: 'majority'
};

mongoose.set('debug', true);

// Log MongoDB connection attempt
console.log('\n=== MongoDB Connection ===');
console.log('Connection URI:', MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));
console.log('Connection options:', JSON.stringify(mongoOptions, null, 2));
console.log('Mongoose version:', require('mongoose/package.json').version);

// Handle MongoDB connection events
mongoose.connection.on('connecting', () => {
  console.log('\nMongoDB: Connecting...');
});

mongoose.connection.on('connected', () => {
  console.log('\nMongoDB: Connected successfully');
  console.log('MongoDB Host:', mongoose.connection.host);
  console.log('MongoDB Port:', mongoose.connection.port);
  console.log('MongoDB Database:', mongoose.connection.name);
});

mongoose.connection.on('error', (err) => {
  console.error('\nMongoDB connection error:', err.message);
  console.error('Error name:', err.name);
  console.error('Error code:', err.code);
  console.error('Error stack:', err.stack);
  
  if (err.name === 'MongoNetworkError') {
    console.error('\nNetwork error connecting to MongoDB. Please check:');
    console.error('1. Is MongoDB running? (run "net start MongoDB" in an admin command prompt)');
    console.error('2. Is the connection string correct?');
    console.error('3. Is there a firewall blocking the connection?');
  }
});

mongoose.connection.on('disconnected', () => {
  console.log('\nMongoDB: Disconnected');
});

// Connect to MongoDB with error handling
const connectDB = async () => {
  console.log('\n=== MongoDB Connection Details ===');
  console.log(`Connecting to: ${MONGODB_URI.replace(/:([^:]*?)@/, ':***@')}`);
  
  return new Promise((resolve, reject) => {
    const connection = mongoose.connection;
    
    const cleanup = () => {
      connection.removeAllListeners('connecting');
      connection.removeAllListeners('connected');
      connection.removeAllListeners('error');
      connection.removeAllListeners('disconnected');
    };
    
    connection.on('connecting', () => {
      console.log('MongoDB: Connecting...');
    });

    connection.on('connected', () => {
      console.log('MongoDB: Connected successfully');
      cleanup();
      resolve(true);
    });

    connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      cleanup();
      reject(err);
    });

    connection.on('disconnected', () => {
      console.log('MongoDB: Disconnected');
    });

    // Set a timeout for the initial connection
    const timeout = setTimeout(() => {
      console.error('MongoDB connection timeout');
      cleanup();
      reject(new Error('Connection timeout'));
    }, 10000);

    console.log('Attempting MongoDB connection...');
    mongoose.connect(MONGODB_URI, mongoOptions).catch(err => {
      console.error('Mongoose connect error:', err);
      clearTimeout(timeout);
      cleanup();
      reject(err);
    });
  });
};

// Start the server after DB connection
const startServer = async () => {
  console.log('\n=== Entering startServer() ===');
  console.log('\n=== Starting Server ===');
  
  try {
    console.log('2. Connecting to database...');
    const isConnected = await connectDB();
    
    if (!isConnected) {
      throw new Error('Database connection failed');
    }
    console.log('3. Database connection successful');

    console.log('\n4. Setting up routes...');
    // Log all available routes
    const routes = [];
    app._router.stack.forEach((middleware) => {
      if (middleware.route) {
        // Routes registered directly on the app
        routes.push(`${Object.keys(middleware.route.methods).join(', ').toUpperCase()} ${middleware.route.path}`);
      } else if (middleware.name === 'router') {
        // Routes added as router
        middleware.handle.stack.forEach((handler) => {
          if (handler.route) {
            routes.push(`${Object.keys(handler.route.methods).join(', ').toUpperCase()} ${handler.route.path}`);
          }
        });
      }
    });

    console.log('\n=== Available Routes ===');
    console.log(routes.join('\n') || 'No routes found');
    
    console.log('\n5. Starting HTTP server...');
    console.log('   - Creating HTTP server instance');
    console.log(`   - Attempting to listen on port ${PORT}`);
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n=== Server Started Successfully ===`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Port: ${PORT}`);
      console.log(`API Base URL: http://localhost:${PORT}/api`);
      console.log(`Server Time: ${new Date().toISOString()}`);
      console.log('====================================');
    });

    // Add error handler for server errors
    server.on('error', (error) => {
      console.error('\n=== SERVER ERROR ===');
      console.error('Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use.`);
      }
      process.exit(1);
    });

    // Handle process termination
    process.on('SIGINT', () => {
      console.log('\n=== Shutting down server ===');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

    // Keep track of open connections
    const connections = new Set();
    server.on('connection', (conn) => {
      connections.add(conn);
      conn.on('close', () => {
        connections.delete(conn);
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error('\n=== Unhandled Rejection ===');
      console.error(err);
      server.close(() => process.exit(1));
    });

    // Handle process termination
    process.on('SIGINT', () => {
      console.log('\n=== Shutting down server ===');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

    return server;
  } catch (error) {
    console.error('\n=== Server Startup Failed ===');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

// Track if server is starting
let isStarting = false;

// Start the application
async function main() {
  console.log('\n=== Starting Application ===');
  console.log('Process ID:', process.pid);
  console.log('Node.js version:', process.version);
  console.log('Platform:', process.platform, process.arch);
  
  // Prevent multiple server starts
  if (isStarting) {
    console.error('Server is already starting');
    return;
  }
  isStarting = true;
  
  try {
    await startServer();
    console.log('Server started successfully');
  } catch (error) {
    console.error('\n=== FATAL ERROR ===');
    console.error('Error starting server:', error);
    console.error('Stack:', error.stack);
    process.exitCode = 1;
  }
}

// Add a small delay to ensure all handlers are registered
setImmediate(() => {
  main().catch(error => {
    console.error('Unexpected error in main:', error);
    process.exitCode = 1;
  });
});

// Keep the process alive
const keepAlive = setInterval(() => {
  console.log('Keep-alive ping');
}, 5000);

// Clean up on exit
onExit(() => {
  clearInterval(keepAlive);
  console.log('Cleaned up keep-alive interval');
});
