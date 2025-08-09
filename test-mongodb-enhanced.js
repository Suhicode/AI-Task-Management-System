const { MongoClient } = require('mongodb');

async function testConnection() {
  const uri = 'mongodb://localhost:27017';
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    connectTimeoutMS: 10000, // Fail fast if initial connection fails
  });

  try {
    console.log('Attempting to connect to MongoDB...');
    await client.connect();
    console.log('✅ Successfully connected to MongoDB server');
    
    // List all databases
    const adminDb = client.db('admin');
    const databases = await adminDb.admin().listDatabases();
    console.log('\nAvailable databases:');
    databases.databases.forEach(db => console.log(`- ${db.name}`));
    
    // Check if our database exists
    const dbName = 'aitaskmanager';
    const dbExists = databases.databases.some(db => db.name === dbName);
    
    if (dbExists) {
      console.log(`\n✅ Database '${dbName}' exists`);
      const db = client.db(dbName);
      
      // List all collections
      const collections = await db.listCollections().toArray();
      console.log('\nCollections in database:');
      if (collections.length > 0) {
        collections.forEach(collection => {
          console.log(`- ${collection.name}`);
        });
      } else {
        console.log('No collections found');
      }
      
      // Check users collection
      const users = db.collection('users');
      const userCount = await users.countDocuments();
      console.log(`\nTotal users in 'users' collection: ${userCount}`);
      
      if (userCount > 0) {
        const firstUser = await users.findOne();
        console.log('\nFirst user in collection (name and email only):');
        console.log({
          name: firstUser.name,
          email: firstUser.email,
          _id: firstUser._id,
          createdAt: firstUser.createdAt
        });
      }
    } else {
      console.log(`\n❌ Database '${dbName}' does not exist`);
    }
    
  } catch (error) {
    console.error('\n❌ Error connecting to MongoDB:');
    console.error(error.message);
    
    // More detailed error information
    if (error.name === 'MongoServerSelectionError') {
      console.error('\nThis typically means:');
      console.error('1. MongoDB is not running');
      console.error('2. The connection string is incorrect');
      console.error('3. There are network connectivity issues');
      console.error('4. MongoDB is not accessible from this network');
    }
    
    console.error('\nTo fix this, try:');
    console.error('1. Make sure MongoDB is running (check services.msc or run "mongod --version")');
    console.error('2. Check if the MongoDB service is running on the default port 27017');
    console.error('3. Verify your connection string and credentials');
    
  } finally {
    if (client) {
      console.log('\nClosing MongoDB connection...');
      await client.close();
      console.log('Connection closed');
    }
  }
}

// Run the test
console.log('Starting MongoDB connection test...\n');
testConnection().catch(console.error);
