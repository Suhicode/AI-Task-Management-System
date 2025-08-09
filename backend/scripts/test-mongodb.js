const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

console.log('Testing MongoDB connection to:', MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));

const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  family: 4
};

async function testConnection() {
  try {
    console.log('Attempting to connect to MongoDB...');
    const startTime = Date.now();
    
    // Try to connect
    await mongoose.connect(MONGODB_URI, options);
    const endTime = Date.now();
    
    console.log('✅ Successfully connected to MongoDB!');
    console.log(`Connection time: ${endTime - startTime}ms`);
    
    // Check if we can perform a simple operation
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('\nCollections in database:');
    console.log(collections.map(c => `- ${c.name}`).join('\n') || 'No collections found');
    
    // Check if admin user exists
    const adminCollection = db.collection('admins');
    const adminUser = await adminCollection.findOne({ email: 'admin@aitm.com' });
    
    if (adminUser) {
      console.log('\n✅ Admin user found:');
      console.log(`- Email: ${adminUser.email}`);
      console.log(`- Role: ${adminUser.role}`);
      console.log(`- Created: ${adminUser.createdAt}`);
    } else {
      console.log('\n❌ Admin user not found');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Failed to connect to MongoDB:', error.message);
    console.error('Error details:', {
      name: error.name,
      code: error.code,
      codeName: error.codeName,
      errorLabels: error.errorLabels
    });
    
    if (error.name === 'MongoNetworkError') {
      console.log('\nTroubleshooting tips:');
      console.log('1. Make sure MongoDB is running (run "net start MongoDB" in an admin command prompt)');
      console.log('2. Check if the connection string is correct');
      console.log('3. Verify that the MongoDB port (default: 27017) is accessible');
      console.log('4. Check if any firewall is blocking the connection');
    }
    
    process.exit(1);
  }
}

testConnection();
