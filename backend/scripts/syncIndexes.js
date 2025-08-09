const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: '../.env' });

// Import models to register them with Mongoose
require('../models/User');
require('../models/Task');
require('../models/AuditLog');

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Sync indexes for all models
const syncIndexes = async () => {
  try {
    await connectDB();
    
    console.log('Starting index synchronization...');
    
    // Get all models
    const models = mongoose.modelNames();
    
    // Sync indexes for each model
    for (const modelName of models) {
      const model = mongoose.model(modelName);
      console.log(`Syncing indexes for model: ${modelName}`);
      
      try {
        const result = await model.syncIndexes();
        console.log(`Successfully synced indexes for ${modelName}:`, result);
      } catch (error) {
        console.error(`Error syncing indexes for ${modelName}:`, error.message);
      }
    }
    
    console.log('Index synchronization completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during index synchronization:', error);
    process.exit(1);
  }
};

// Run the sync
syncIndexes();
