const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './backend/.env' });

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

// Import models
const Admin = require('./backend/models/Admin');
const User = require('./backend/models/User');

// Test function to verify admin credentials
async function testAdminAuth() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB successfully');

    // Find admin user
    const email = 'admin@aitm.com';
    const password = 'Admin@123';
    
    console.log(`Looking for admin with email: ${email}`);
    const admin = await Admin.findOne({ email }).select('+password');
    
    if (!admin) {
      console.log('Admin not found. Creating default admin...');
      
      // Create default admin if not exists
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      const newAdmin = new Admin({
        email,
        password: hashedPassword,
        role: 'admin'
      });
      
      await newAdmin.save();
      console.log('Default admin created successfully');
      
      // Test authentication with newly created admin
      return testAdminAuth();
    }
    
    console.log('Admin found:', {
      id: admin._id,
      email: admin.email,
      passwordExists: !!admin.password,
      passwordLength: admin.password ? admin.password.length : 0
    });
    
    // Test password match
    console.log('Testing password match...');
    const isMatch = await admin.matchPassword(password);
    console.log('Password match result:', isMatch);
    
    if (isMatch) {
      // Generate JWT token
      const token = admin.getSignedJwtToken();
      console.log('JWT token generated successfully:', token.substring(0, 20) + '...');
      
      console.log('Authentication test PASSED ✅');
      return true;
    } else {
      console.log('Authentication test FAILED ❌ - Password does not match');
      return false;
    }
    
  } catch (error) {
    console.error('Authentication test error:', error);
    return false;
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

// Run the test
testAdminAuth()
  .then(result => {
    console.log('Test completed with result:', result);
    process.exit(result ? 0 : 1);
  })
  .catch(err => {
    console.error('Test failed with error:', err);
    process.exit(1);
  });
