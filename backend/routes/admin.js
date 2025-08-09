const express = require('express');
const router = express.Router();
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const userController = require('../controllers/userController');
const taskController = require('../controllers/tasks');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/fileUpload');
const { adminLimiter } = require('../middleware/rateLimit');
const { validate, schemas } = require('../middleware/validation');

// Apply rate limiting to all admin routes
router.use(adminLimiter);

// Dashboard stats route
router.get('/dashboard/stats', protect, authorize('admin'), adminController.getDashboardStats);

// User management routes
router.route('/users')
  .get(protect, authorize('admin'), userController.getUsers)
  .post(protect, authorize('admin'), userController.createUser);

router.route('/users/:id')
  .get(protect, authorize('admin'), userController.getUser)
  .put(protect, authorize('admin'), userController.updateUser)
  .delete(protect, authorize('admin'), userController.deleteUser);

// User activity tracking endpoint
router.get('/users/:userId/activities', protect, authorize('admin'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20 } = req.query;
    
    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get activities from audit log
    const activities = await AuditLog.find({
      userId,
      action: { $exists: true }
    })
    .sort({ timestamp: -1 })
    .limit(Number.parseInt(limit))
    .lean();
    
    res.json({
      success: true,
      data: activities.map(activity => ({
        id: activity._id,
        action: activity.action,
        timestamp: activity.timestamp,
        details: activity.metadata || ''
      }))
    });
  } catch (error) {
    console.error('Error fetching user activities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activities',
      error: error.message
    });
  }
});

// Task management routes
router.route('/tasks')
  .get(protect, authorize('admin'), taskController.getTasks)
  .post(
    protect, 
    authorize('admin'),
    validate(schemas.createTask, 'body'),
    taskController.adminCreateTask
  );

router.route('/tasks/upload')
  .post(protect, authorize('admin'), uploadAvatar, taskController.uploadTasksFromFile);

router.route('/tasks/:id')
  .get(protect, authorize('admin'), taskController.getTask)
  .put(
    protect, 
    authorize('admin'),
    validate(schemas.updateTask, 'body'),
    taskController.updateTask
  )
  .delete(protect, authorize('admin'), taskController.deleteTask);

// Import tasks
router.post('/tasks/import', protect, authorize('admin'), uploadAvatar, taskController.uploadTasksFromFile);

// Bulk task deletion endpoint
router.post('/tasks/bulk-delete', protect, authorize('admin'), async (req, res) => {
  try {
    const { taskIds } = req.body;
    
    if (!taskIds || !Array.isArray(taskIds)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid task IDs provided' 
      });
    }
    
    const result = await taskController.deleteMany({ 
      _id: { $in: taskIds },
      createdBy: req.user._id 
    });
    
    res.json({
      success: true,
      data: result,
      message: `Deleted ${result.deletedCount} tasks`
    });
  } catch (error) {
    console.error('Error bulk deleting tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete tasks',
      error: error.message
    });
  }
});

// Analytics route
router.get('/analytics', (req, res) => {
  res.status(200).json({
    success: true,
    data: 'Admin analytics data'
  });
});

module.exports = router;
