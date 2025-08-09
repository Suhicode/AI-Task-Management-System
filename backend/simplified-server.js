// Minimal server with error handling
console.log('1. Starting minimal server...');

try {
  // Load core modules
  console.log('2. Loading core modules...');
  const express = require('express');
  const path = require('path');
  const fs = require('fs');
  
  // Initialize Express
  console.log('3. Initializing Express...');
  const app = express();
  const PORT = 5001;
  
  // Basic middleware
  console.log('4. Setting up basic middleware...');
  app.use(express.json());
  
  // Basic static file serving
  console.log('6. Setting up basic static file serving...');
  app.use(express.static(path.join(__dirname, 'public')));
  
  // MongoDB connection
  console.log('5. Setting up MongoDB connection...');
  const mongoose = require('mongoose');
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager?retryWrites=true&w=majority';
  
  const connectDB = async () => {
    try {
      console.log('   - Attempting to connect to MongoDB...');
      await mongoose.connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('   - MongoDB connection successful');
      return true;
    } catch (error) {
      console.error('   - Failed to connect to MongoDB:', error.message);
      console.error('   - Full error:', error);
      return false;
    }
  };
  
  // CORS configuration
  console.log('6. Setting up CORS...');
  const cors = require('cors');
  const corsOptions = {
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      // List of allowed origins
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:5000',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5000'
      ];
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token', 'Accept', 'Origin', 'X-Requested-With', 'Cache-Control', 'Pragma', 'Expires'],
    exposedHeaders: ['Content-Type', 'Authorization', 'x-auth-token', 'Cache-Control', 'Pragma', 'Expires'],
    optionsSuccessStatus: 204
  };
  
  app.use(cors(corsOptions));
  console.log('   - CORS middleware configured');
  
  // Import route files
  console.log('7. Loading route files...');
  
  // Simplified admin routes for testing
  const simplifiedAdminRoutes = require('./routes/simplified-admin');
  app.use('/api/admin', simplifiedAdminRoutes);
  console.log('   - Simplified admin routes loaded at /api/admin');
  
  // Test routes
  console.log('8. Setting up test routes...');
  
  // Basic test route
  app.get('/api/test', (req, res) => {
    console.log('Test route hit');
    res.json({ 
      message: 'Minimal server is working',
      features: {
        staticServing: true,
        testEndpoint: true,
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
      },
      database: {
        host: mongoose.connection.host,
        name: mongoose.connection.name,
        state: mongoose.STATES[mongoose.connection.readyState]
      }
    });
  });
  
  // Database test route
  app.get('/api/db-test', async (req, res) => {
    try {
      const collections = await mongoose.connection.db.listCollections().toArray();
      res.json({
        success: true,
        collections: collections.map(c => c.name),
        database: {
          name: mongoose.connection.name,
          host: mongoose.connection.host,
          state: mongoose.STATES[mongoose.connection.readyState]
        }
      });
    } catch (error) {
      console.error('Database test error:', error);
      res.status(500).json({
        success: false,
        error: 'Database test failed',
        details: error.message,
        connectionState: mongoose.STATES[mongoose.connection.readyState]
      });
    }
  });
  
  // Start server
  console.log('9. Starting server...');
  const startServer = async () => {
    const dbConnected = await connectDB();
    if (!dbConnected) {
      console.error('   - Server not started due to database connection error');
      process.exit(1);
    }
    
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`\nServer running on port ${PORT}`);
      console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      console.log(`Database: ${mongoose.connection.name}`);
    });
    
    return server;
  };
  
  // Start the server
  startServer().then(server => {
    // Error handling
    server.on('error', (error) => {
      console.error('Server error:', error);
      process.exit(1);
    });
    
    // Handle process termination
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Shutting down gracefully');
      server.close(() => {
        console.log('Process terminated');
      });
    });
    
    process.on('SIGINT', () => {
      console.log('SIGINT received. Shutting down gracefully');
      server.close(() => {
        console.log('Process terminated');
      });
    });
    
    console.log('8. Server setup complete');
  }).catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
  
  // Keep the process alive
  process.stdin.resume();
  
  // Global error handlers
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });
  
  console.log('7. Server setup complete');
  
} catch (error) {
  console.error('Fatal error during server startup:', error);
  process.exit(1);
}
