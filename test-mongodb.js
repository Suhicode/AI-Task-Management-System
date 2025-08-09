const { MongoClient } = require('mongodb');

async function testConnection() {
  const uri = 'mongodb://localhost:27017/aitaskmanager';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Successfully connected to MongoDB');
    
    const db = client.db('aitaskmanager');
    const collections = await db.collections();
    console.log('Available collections:');
    collections.forEach(collection => {
      console.log(`- ${collection.collectionName}`);
    });
    
    // Check if users collection exists
    const users = db.collection('users');
    const userCount = await users.countDocuments();
    console.log(`Total users in database: ${userCount}`);
    
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  } finally {
    await client.close();
  }
}

testConnection();
