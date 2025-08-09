const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: './backend/.env' });

// Import models and controllers
const Admin = require('./backend/models/Admin');
const User = require('./backend/models/User');
const authController = require('./backend/controllers/auth');

// Create Express app
const app = express();

// Set port
const PORT = process.env.PORT || 3001;

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

// Middleware
app.use(express.json());

// Configure CORS
const corsOptions = {
  origin: '*', // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
};

app.use(cors(corsOptions));

// Add explicit CORS headers for all responses
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-auth-token');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
});

// Check upload directories
const uploadDir = path.join(__dirname, 'backend', 'public', 'uploads', 'avatars');
console.log('Upload directory:', uploadDir);

// Ensure directories exist
const publicDir = path.join(__dirname, 'backend', 'public');
const uploadsDir = path.join(__dirname, 'backend', 'public', 'uploads');
const avatarsDir = path.join(__dirname, 'backend', 'public', 'uploads', 'avatars');

[publicDir, uploadsDir, avatarsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    console.log(`Creating directory: ${dir}`);
    fs.mkdirSync(dir, { recursive: true });
  }
  console.log(`Directory exists: ${dir}`);
  
  try {
    fs.accessSync(dir, fs.constants.W_OK);
    console.log(`Directory is writable: ${dir}`);
  } catch (err) {
    console.error(`Directory is not writable: ${dir}`, err);
  }
});

// Serve static files
app.use(express.static(path.join(__dirname, 'backend', 'public')));
console.log('Serving static files from:', path.join(__dirname, 'backend', 'public'));

// Root endpoint
app.get('/api/v1', (req, res) => {
  res.json({ message: 'API is running' });
});

// Auth routes
app.post('/api/v1/auth/login', authController.login);

// Connect to MongoDB and start server
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('MongoDB: Connected successfully');
    console.log(`MongoDB Host: ${mongoose.connection.host}`);
    console.log(`MongoDB Port: ${mongoose.connection.port}`);
    console.log(`MongoDB Database: ${mongoose.connection.name}`);
    console.log('MongoDB connection successful');
    
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    return false;
  }
}

// Start the server
async function startServer() {
  try {
    const isConnected = await connectDB();
    
    if (isConnected) {
      const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(`\nServer running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        console.log(`API URL: http://localhost:${PORT}/api/v1`);
        console.log(`Server is listening on all network interfaces (0.0.0.0:${PORT})`);
      });
      
      // Keep the server running
      process.stdin.resume();
      
      // Handle unhandled promise rejections
      process.on('unhandledRejection', (err) => {
        console.error('Unhandled Rejection:', err);
        // Don't exit the process, just log the error
        console.error('Server continuing despite error');
      });
      
      return server;
    } else {
      console.error('Failed to connect to MongoDB');
      return null;
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    return null;
  }
}

// Start the server
startServer();
