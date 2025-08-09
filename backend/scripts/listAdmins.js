const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '../.env' });

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

async function listAdmins() {
  const client = new MongoClient(uri);
  
  try {
    console.log('Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db();
    console.log('Database name:', db.databaseName);
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\nCollections:');
    collections.forEach(collection => {
      console.log(`- ${collection.name}`);
    });
    
    // Check admins collection
    const admins = db.collection('admins');
    const adminCount = await admins.countDocuments();
    console.log(`\nFound ${adminCount} admin(s) in the database`);
    
    if (adminCount > 0) {
      const adminList = await admins.find({}).toArray();
      console.log('\nAdmin users:');
      console.log(JSON.stringify(adminList, null, 2));
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
    console.log('\nConnection closed');
  }
}

listAdmins().catch(console.error);
