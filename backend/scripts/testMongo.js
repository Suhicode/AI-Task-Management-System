const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });

console.log('Testing MongoDB connection...');
console.log('MongoDB URI:', process.env.MONGODB_URI);

// Set up event listeners
mongoose.connection.on('connecting', () => {
  console.log('Mongoose connecting to MongoDB...');
});

mongoose.connection.on('connected', () => {
  console.log('✅ Mongoose connected to MongoDB');  
  console.log('Database name:', mongoose.connection.name);
  console.log('Database host:', mongoose.connection.host);
  console.log('Database port:', mongoose.connection.port);
  
  // List all collections
  mongoose.connection.db.listCollections().toArray((err, collections) => {
    if (err) {
      console.error('Error listing collections:', err);
    } else {
      console.log('\nCollections in database:');
      collections.forEach(collection => {
        console.log(`- ${collection.name}`);
      });
    }
    
    // Close the connection
    mongoose.connection.close(() => {
      console.log('\nMongoDB connection closed');
      process.exit(0);
    });
  });
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
  process.exit(1);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

// Connect to MongoDB
console.log('\nAttempting to connect to MongoDB...');
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of 30s
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});
