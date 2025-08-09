const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

console.log('=== MongoDB Connection Test ===');
console.log(`Connecting to: ${MONGODB_URI.replace(/:([^:]*?)@/, ':***@')}`);

// Set up event listeners
mongoose.connection.on('connecting', () => {
  console.log('MongoDB: Connecting...');});

mongoose.connection.on('connected', () => {
  console.log('MongoDB: Connected successfully');
  process.exit(0);
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB: Disconnected');
});

// Try to connect
console.log('Attempting to connect to MongoDB...');
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
});

// Set a timeout to prevent hanging
setTimeout(() => {
  console.error('Error: Connection timeout');
  process.exit(1);
}, 10000);
