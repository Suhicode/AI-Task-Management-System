const express = require('express');
const router = express.Router();

// Middleware to check if user is authenticated and has admin role
const checkAdmin = (req, res, next) => {
  // For development/testing, we'll just add a mock user
  req.user = { id: 'test-admin', role: 'admin' };
  next();
};

// Dashboard stats route - simplified version
router.get('/dashboard/stats', checkAdmin, (req, res) => {
  console.log('Dashboard stats requested');
  res.json({
    success: true,
    data: {
      totalUsers: 1,
      activeTasks: 0,
      completedTasks: 0,
      recentActivities: []
    },
    message: 'Dashboard stats retrieved successfully'
  });
});

// User management routes - simplified versions
router.get('/users', checkAdmin, (req, res) => {
  res.json({
    success: true,
    data: [
      {
        _id: 'test-user-1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user'
      }
    ],
    message: 'Users retrieved successfully'
  });
});

module.exports = router;
