require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

console.log('MongoDB URI:', process.env.MONGODB_URI);

// Set up event listeners
mongoose.connection.on('connecting', () => {
  console.log('Connecting to MongoDB...');
});

mongoose.connection.on('connected', () => {
  console.log('✅ Connected to MongoDB');
  console.log('Database name:', mongoose.connection.name);
  console.log('Database host:', mongoose.connection.host);
  console.log('Database port:', mongoose.connection.port);
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    console.log('\n=== Creating Admin User ===');
    
    // Remove any existing admin with this email
    const result = await Admin.deleteMany({ email: 'admin@aitm.com' });
    console.log(`Removed ${result.deletedCount} existing admin user(s) with this email`);

    // Create admin user
    const admin = await Admin.create({
      email: 'admin@aitm.com',  // Default email
      password: 'Admin@123',     // Default password - CHANGE THIS IN PRODUCTION
      role: 'admin'
    });


    console.log('\n✅ Admin user created successfully!');
    console.log('Email: admin@aitm.com');
    console.log('Password: Admin@123');
    console.log('User ID:', admin._id);
    console.log('\n⚠️  IMPORTANT: Change this password immediately after first login!');
    
    // Verify the user was created
    const createdAdmin = await Admin.findOne({ email: 'admin@aitm.com' }).select('+password');
    if (createdAdmin) {
      console.log('\n✅ Verified admin user in database:');
      console.log('ID:', createdAdmin._id);
      console.log('Email:', createdAdmin.email);
      console.log('Hashed Password:', createdAdmin.password);
      console.log('Created At:', createdAdmin.createdAt);
    } else {
      console.log('❌ Failed to verify admin user creation');
    }
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    // Close the connection
    mongoose.connection.close(() => {
      console.log('\nMongoDB connection closed');
      process.exit(0);
    });
  }
}).catch(err => {
  console.error('❌ Failed to connect to MongoDB:', err);
  process.exit(1);
});
