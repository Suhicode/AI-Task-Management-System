const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

// Create Express app
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Simple test route
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'Test endpoint working!' });
});

// Dashboard stats mock endpoint
app.get('/api/v1/admin/dashboard/stats', (req, res) => {
  const mockStats = {
    success: true,
    data: {
      totalUsers: 10,
      activeUsers: 7,
      totalTasks: 25,
      completedTasks: 15,
      inProgressTasks: 5,
      pendingTasks: 5,
      overdueTasks: 2,
      recentUsers: [
        { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
        { id: '2', name: 'Test User', email: 'test@example.com', role: 'user' }
      ]
    }
  };
  res.json(mockStats);
});

// Start server with in-memory MongoDB
async function startServer() {
  try {
    // Start in-memory MongoDB
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    console.log('In-memory MongoDB started at:', mongoUri);
    
    // Connect to in-memory DB
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to in-memory MongoDB');
    
    // Start Express server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\nTest server running on http://localhost:${PORT}`);
      console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
      console.log(`Dashboard stats: http://localhost:${PORT}/api/v1/admin/dashboard/stats`);
    });
    
    // Handle process termination
    process.on('SIGINT', async () => {
      await mongoose.disconnect();
      await mongoServer.stop();
      console.log('\nTest server stopped');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Failed to start test server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
