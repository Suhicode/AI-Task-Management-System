const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '../.env' });

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';
const client = new MongoClient(uri);

async function run() {
  try {
    console.log('Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Successfully connected to MongoDB');
    
    const db = client.db();
    console.log('Database name:', db.databaseName);
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\nCollections:');
    collections.forEach(collection => {
      console.log(`- ${collection.name}`);
    });
    
    // Check if admins collection exists
    const adminCollection = db.collection('admins');
    const adminCount = await adminCollection.countDocuments();
    console.log(`\nFound ${adminCount} admin(s) in the database`);
    
    if (adminCount > 0) {
      const admin = await adminCollection.findOne({});
      console.log('\nSample admin:', {
        _id: admin._id,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt
      });
    } else {
      console.log('\nNo admin users found. Creating one...');
      const result = await adminCollection.insertOne({
        email: 'admin@aitm.com',
        password: '$2a$10$Xz8YdVF0IbBi3TGiMf/.uerS', // Hashed 'Admin@123'
        role: 'admin',
        createdAt: new Date()
      });
      console.log('✅ Created admin user:', result.insertedId);
    }
    
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await client.close();
    console.log('\nConnection closed');
  }
}

run().catch(console.dir);
