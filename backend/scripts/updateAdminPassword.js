require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

console.log('MongoDB URI:', process.env.MONGODB_URI);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
}).then(async () => {
  try {
    console.log('\n=== Updating Admin Password ===');
    
    const email = 'admin@aitm.com';
    const newPassword = 'Admin@123';
    
    // Find the admin user
    const admin = await Admin.findOne({ email });
    
    if (!admin) {
      console.log('❌ Admin user not found');
      process.exit(1);
    }
    
    console.log(`Found admin user: ${admin.email}`);
    
    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    
    // Save the updated admin
    await admin.save();
    
    console.log('✅ Admin password updated successfully');
    console.log('Email:', admin.email);
    console.log('New Password (plaintext for testing):', newPassword);
    
  } catch (error) {
    console.error('❌ Error updating admin password:', error);
  } finally {
    mongoose.connection.close();
  }
}).catch(err => {
  console.error('❌ Failed to connect to MongoDB:', err);
  process.exit(1);
});
