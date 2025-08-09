const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: './backend/.env' });

// Create Express app
const app = express();

// Import models
const Admin = require('./backend/models/Admin');
const User = require('./backend/models/User');

// Middleware
app.use(express.json());
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));

// Add explicit CORS headers for all responses
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-auth-token');
  next();
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Auth Test Server is running' });
});

// Login endpoint
app.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    
    const { email, password } = req.body;

    // Validate email and password
    if (!email || !password) {
      console.log('Login failed: Email or password missing');
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password',
      });
    }

    console.log(`Attempting login for email: ${email}`);

    // Check for user
    let user = await User.findOne({ email }).select('+password');
    let userType = 'user';
    let isAdmin = false;
    
    // If not found in User collection, check Admin collection
    if (!user) {
      console.log(`User not found in User collection, checking Admin collection for email: ${email}`);
      user = await Admin.findOne({ email }).select('+password');
      if (user) {
        userType = 'admin';
        isAdmin = true;
        console.log(`User found in Admin collection with ID: ${user._id}`);
      }
    } else {
      console.log(`User found in User collection with ID: ${user._id}`);
    }
    
    // If no user found in either collection
    if (!user) {
      console.log(`Login failed: No user found with email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }
    
    console.log(`Checking password for ${userType} with email: ${email}`);
    console.log(`Password hash exists: ${!!user.password}`);
    
    // Check if password matches
    const isMatch = await user.matchPassword(password);
    
    if (!isMatch) {
      console.log(`Login failed: Password does not match for email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }
    
    console.log(`Login successful for ${userType}: ${user.email}`);
    
    // Create token
    const token = user.getSignedJwtToken();
    console.log(`Generated JWT token: ${token.substring(0, 20)}...`);
    
    // Prepare user data for response
    const userData = {
      _id: user._id,
      email: user.email,
      role: userType === 'admin' ? 'admin' : (user.role || 'user'),
      isAdmin: isAdmin,
      userType: userType
    };
    
    console.log('User data prepared:', userData);
    
    // Add additional fields if they exist
    if (user.name) userData.name = user.name;
    if (user.avatar) userData.avatar = user.avatar;
    if (user.preferences) userData.preferences = user.preferences;

    const responseData = { 
      success: true, 
      data: {
        token,
        user: userData
      } 
    };
    
    console.log('Sending login response with status 200');
    return res.status(200).json(responseData);
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: `Login failed: ${error.message}`
    });
  }
});

// Create default admin if not exists
async function createDefaultAdmin() {
  try {
    const email = 'admin@aitm.com';
    const password = 'Admin@123';
    
    const admin = await Admin.findOne({ email });
    
    if (!admin) {
      console.log('Creating default admin user...');
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      const newAdmin = new Admin({
        email,
        password: hashedPassword,
        role: 'admin'
      });
      
      await newAdmin.save();
      console.log('Default admin created successfully');
    } else {
      console.log('Default admin already exists');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
}

// Connect to MongoDB and start server
const PORT = 3002;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => {
    console.log('Connected to MongoDB successfully');
    
    // Create default admin
    return createDefaultAdmin();
  })
  .then(() => {
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Auth Test Server running on port ${PORT}`);
      console.log(`Test the login API at: http://127.0.0.1:${PORT}/login`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });
