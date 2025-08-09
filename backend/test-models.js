console.log('=== Testing Models ===');
console.log('Node.js version:', process.version);

// Load environment variables
require('dotenv').config();

// Track process events
process.on('exit', (code) => {
  console.log(`Process exiting with code ${code}`);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Keep process alive
const keepAlive = setInterval(() => {
  console.log('Process still alive...');
}, 1000);

// Load models one by one
async function testModels() {
  try {
    // Load mongoose first
    console.log('\n1. Loading mongoose...');
    const mongoose = require('mongoose');
    
    // Connect to MongoDB
    console.log('2. Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('3. MongoDB connected successfully');
    
    // Load models one by one
    const fs = require('fs');
    const path = require('path');
    const modelsPath = path.join(__dirname, 'models');
    
    console.log('4. Loading models from:', modelsPath);
    
    const modelFiles = fs.readdirSync(modelsPath).filter(file => 
      file.endsWith('.js') && file !== 'index.js'
    );
    
    console.log(`Found ${modelFiles.length} model files`);
    
    for (const file of modelFiles) {
      try {
        console.log(`\n--- Loading model: ${file} ---`);
        const modelPath = path.join(modelsPath, file);
        require(modelPath);
        console.log(`✅ Successfully loaded: ${file}`);
      } catch (err) {
        console.error(`❌ Error loading model ${file}:`, err);
        // Don't exit, continue with other models
      }
    }
    
    console.log('\nAll models loaded. Keeping process alive...');
    
  } catch (error) {
    console.error('Test failed:', error);
    clearInterval(keepAlive);
    process.exit(1);
  }
}

// Start the test
testModels().catch(error => {
  console.error('Test failed:', error);
  clearInterval(keepAlive);
  process.exit(1);
});
