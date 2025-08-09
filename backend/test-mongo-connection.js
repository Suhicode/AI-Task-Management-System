// Simple MongoDB connection test
console.log('=== Testing MongoDB Connection ===');
console.log('Node.js version:', process.version);

const { MongoClient } = require('mongodb');

// Connection URI
const uri = 'mongodb://127.0.0.1:27017';

// Create a new MongoClient
const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  family: 4, // Use IPv4
});

async function testConnection() {
  try {
    console.log('Connecting to MongoDB...');
    
    // Connect the client to the server
    await client.connect();
    console.log('Connected successfully to MongoDB');
    
    // Get the database
    const db = client.db('aitaskmanager');
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('Collections in database:');
    console.log(collections.map(c => c.name).join(', ') || 'No collections found');
    
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  } finally {
    // Close the connection
    await client.close();
    console.log('Connection closed');
  }
}

// Run the test
testConnection().catch(console.error);
