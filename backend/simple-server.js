const express = require('express');
const cors = require('cors');
const path = require('path');

// Create Express app
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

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

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nTest server running on http://localhost:${PORT}`);
  console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`Dashboard stats: http://localhost:${PORT}/api/v1/admin/dashboard/stats`);
});

console.log('Simple test server started');
