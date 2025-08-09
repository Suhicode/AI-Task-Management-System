const express = require('express');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskAnalytics,
  uploadTasksFromFile
} = require('../controllers/tasks');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Re-route into other resource routers
// router.use('/:taskId/comments', commentRouter);

router
  .route('/')
  .get(protect, getTasks)
  .post(protect, createTask);

// Import tasks from file (CSV/Excel)
router.post('/import', protect, upload, uploadTasksFromFile);

router
  .route('/:id')
  .get(protect, getTask)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router.route('/analytics').get(protect, getTaskAnalytics);

module.exports = router;
