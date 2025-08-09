require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

console.log('MongoDB URI:', process.env.MONGODB_URI);

// Connect to DB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('Successfully connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const checkAdmin = async () => {
  try {
    console.log('\n=== Checking database connection ===');
    console.log('Database name:', mongoose.connection.name);
    console.log('Database host:', mongoose.connection.host);
    console.log('Database port:', mongoose.connection.port);
    
    console.log('\n=== Checking admin users ===');
    
    // Find all admin users
    const admins = await Admin.find({}).select('+password').lean();
    
    if (admins.length === 0) {
      console.log('❌ No admin users found in the database');
    } else {
      console.log(`✅ Found ${admins.length} admin user(s):`);
      admins.forEach((admin, index) => {
        console.log(`\n🔹 Admin ${index + 1}:`);
        console.log(`   - ID: ${admin._id}`);
        console.log(`   - Email: ${admin.email}`);
        console.log(`   - Role: ${admin.role}`);
        console.log(`   - Created: ${admin.createdAt}`);
        console.log(`   - Hashed Password: ${admin.password}`);
      });
    }
    
    // Check if we can query the admin collection directly
    console.log('\n=== Checking admin collection ===');
    const collections = await mongoose.connection.db.listCollections({ name: 'admins' }).toArray();
    if (collections.length > 0) {
      console.log('✅ Found admins collection');
      const count = await mongoose.connection.db.collection('admins').countDocuments();
      console.log(`   - Total documents: ${count}`);
    } else {
      console.log('❌ Admins collection not found');
    }
    
  } catch (error) {
    console.error('❌ Error checking admin user:', error.message);
  } finally {
    // Close the connection
    mongoose.connection.close();
  }
};

// Run the script
checkAdmin();
