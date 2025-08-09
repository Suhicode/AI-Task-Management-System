const { MongoClient } = require('mongodb');

async function checkMongoDB() {
  const uri = 'mongodb://localhost:27017';
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });

  try {
    console.log('Attempting to connect to MongoDB...');
    await client.connect();
    console.log('✅ Successfully connected to MongoDB server');
    
    // Try to list databases
    console.log('\nListing databases...');
    const adminDb = client.db('admin');
    const result = await adminDb.admin().listDatabases();
    console.log(`Found ${result.databases.length} databases`);
    
    // Check if our database exists
    const dbName = 'aitaskmanager';
    const dbExists = result.databases.some(db => db.name === dbName);
    
    if (dbExists) {
      console.log(`✅ Database '${dbName}' exists`);
      const db = client.db(dbName);
      
      // Try to list collections
      try {
        const collections = await db.listCollections().toArray();
        console.log(`\nFound ${collections.length} collections in '${dbName}':`);
        collections.forEach(col => console.log(`- ${col.name}`));
      } catch (colError) {
        console.error('❌ Error listing collections:', colError.message);
      }
    } else {
      console.log(`ℹ️  Database '${dbName}' does not exist`);
    }
    
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:');
    console.error(error.message);
    
    if (error.name === 'MongoServerSelectionError') {
      console.error('\nThis typically means:');
      console.error('1. MongoDB is not running');
      console.error('2. The connection string is incorrect');
      console.error('3. There are network/firewall issues');
    }
    
  } finally {
    if (client) {
      await client.close();
      console.log('\nConnection closed');
    }
  }
}

// Run the check
console.log('Starting MongoDB connection check...\n');
checkMongoDB().catch(console.error);
