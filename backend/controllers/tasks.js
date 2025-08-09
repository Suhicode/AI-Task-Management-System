const Task = require('../models/Task');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const mongoose = require('mongoose');
const path = require('node:path');
const parseFile = require('../utils/fileParser');
const fs = require('node:fs');
const { invalidateByPattern } = require('../utils/cache');

// Invalidate dashboard cache when tasks change
const invalidateTaskCaches = async () => {
  try {
    // Invalidate dashboard stats
    await invalidateByPattern('admin:dashboard:stats');
    // Invalidate any task-related caches
    await invalidateByPattern('task:*');
  } catch (error) {
    console.error('Error invalidating task caches:', error);
  }
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res, next) => {
  // Copy req.query
  const reqQuery = { ...req.query };
  
  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
  
  // Remove fields from reqQuery
  for (const param of removeFields) {
    delete reqQuery[param];
  }

  // Create query string
  let queryStr = JSON.stringify(reqQuery);
  
  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
  
  // Parse the query
  const queryObj = JSON.parse(queryStr);
  
  // Handle search parameter
  if (req.query.search) {
    queryObj.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } }
    ];
  }
  
  // Handle status filter
  if (req.query.status) {
    if (req.query.status === 'overdue') {
      queryObj.dueDate = { $lt: new Date() };
      queryObj.status = { $ne: 'completed' };
    } else {
      queryObj.status = req.query.status;
    }
  }
  
  // Handle assignedTo filter
  if (req.query.assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(req.query.assignedTo)) {
      return next(new ErrorResponse('Invalid user ID format', 400));
    }
    queryObj.assignedTo = req.query.assignedTo;
  }
  
  // Handle category filter
  if (req.query.category) {
    queryObj.category = req.query.category;
  }
  
  // Handle priority filter
  if (req.query.priority) {
    queryObj.priority = req.query.priority;
  }
  
  // Finding resource with populated assignedTo field
  let query = Task.find(queryObj)
    .populate('assignedTo', 'name email')
    .populate('user', 'name email');

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = Number.parseInt(req.query.page, 10) || 1;
  const limit = Number.parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  // Get total count with the same filters
  const total = await Task.countDocuments(queryObj);

  // Apply pagination
  query = query.skip(startIndex).limit(limit);

  // Executing query
  const tasks = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.status(200).json({
    success: true,
    count: tasks.length,
    pagination,
    data: tasks
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('user', 'name email');

  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.user = req.user.id;
  
  // Invalidate caches in the background
  await invalidateTaskCaches();
  
  // Validate required fields
  const { title, assignedTo, dueDate } = req.body;
  
  if (!title) {
    return next(new ErrorResponse('Please provide a title for the task', 400));
  }
  
  if (title.length < 3 || title.length > 100) {
    return next(new ErrorResponse('Title must be between 3-100 characters', 400));
  }
  
  if (!assignedTo) {
    return next(new ErrorResponse('Please assign the task to a user', 400));
  }
  
  // Validate MongoDB ID format
  if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
    return next(new ErrorResponse('Invalid user ID format', 400));
  }
  
  // Validate assigned user exists
  const assignedUser = await User.findById(assignedTo);
  if (!assignedUser) {
    return next(new ErrorResponse(`No user found with id ${assignedTo}`, 404));
  }
  
  // Validate and format due date
  if (dueDate) {
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return next(new ErrorResponse('Invalid due date format', 400));
    }
    req.body.dueDate = parsedDate;
  } else {
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
    req.body.dueDate = oneWeekFromNow;
  }

  const task = await Task.create(req.body);
  
  // Populate the assignedTo and user fields for the response
  const populatedTask = await Task.findById(task._id)
    .populate('assignedTo', 'name email')
    .populate('user', 'name email');

  res.status(201).json({
    success: true,
    data: populatedTask
  });
});

// @desc    Create task (Admin)
// @route   POST /api/admin/tasks
// @access  Private/Admin
exports.adminCreateTask = asyncHandler(async (req, res) => {
  try {
    console.log('Task creation request received');
    
    // Validate required fields
    const { title, assignedTo } = req.body;
    
    if (!title) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a title for the task' 
      });
    }
    
    if (!assignedTo) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please assign the task to a user' 
      });
    }
    
    // Find an admin user to use as creator
    let creatorId;
    try {
      const admin = await User.findOne({ role: 'admin' });
      if (admin) {
        creatorId = admin._id;
        console.log('Using admin user as creator:', creatorId);
      } else {
        // Fallback to a default ID if no admin found
        creatorId = '60d0fe4f5311236168a109ca';
        console.log('No admin found, using default ID:', creatorId);
      }
    } catch (err) {
      console.error('Error finding admin user:', err);
      // Fallback to a default ID
      creatorId = '60d0fe4f5311236168a109ca';
    }
    
    // Create task data with all necessary fields
    const taskData = {
      title: title,
      description: req.body.description || '',
      status: req.body.status || 'pending',
      priority: req.body.priority || 'medium',
      assignedTo: assignedTo,
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: creatorId // Use the admin ID we found or the default
    };
    
    console.log('Creating task with data:', taskData);
    
    // Create the task
    const task = await Task.create(taskData);
    
    // Invalidate caches in the background
    await invalidateTaskCaches();
    
    // Populate the assignedTo field for the response
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email');

    // Return success response
    return res.status(201).json({
      success: true,
      data: populatedTask
    });
  } catch (error) {
    console.error('Task creation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error creating task',
      error: error.message
    });
  }
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  try {
    console.log('--- TASK UPDATE REQUEST START ---');
    console.log('Request params:', JSON.stringify(req.params, null, 2));
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    if (!req.params.id) {
      console.error('No task ID provided in request');
      return res.status(400).json({ 
        success: false, 
        message: 'Task ID is required' 
      });
    }
    
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.error('Invalid task ID format:', req.params.id);
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid task ID format' 
      });
    }
    
    console.log('--- FINDING TASK ---');
    let task = await Task.findById(req.params.id);
    
    if (!task) {
      console.error('Task not found with ID:', req.params.id);
      return res.status(404).json({
        success: false,
        message: `Task not found with id of ${req.params.id}`
      });
    }
    
    console.log('Found task:', JSON.stringify(task, null, 2));
    
    // Check if the task is being reassigned
    if (req.body.assignedTo) {
      // Validate MongoDB ID format
      if (!mongoose.Types.ObjectId.isValid(req.body.assignedTo)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID format'
        });
      }
      
      // Validate the new assignee exists
      const assignedUser = await User.findById(req.body.assignedTo);
      if (!assignedUser) {
        return res.status(404).json({
          success: false,
          message: `No user found with id ${req.body.assignedTo}`
        });
      }
    }
    
    // Handle status changes
    if (req.body.status === 'completed' && task.status !== 'completed') {
      req.body.completedAt = Date.now();
    } else if (req.body.status !== 'completed' && task.status === 'completed') {
      req.body.completedAt = undefined;
    }

    // Validate and format due date
    if (req.body.dueDate) {
      const parsedDate = new Date(req.body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid due date format'
        });
      }
      req.body.dueDate = parsedDate;
    }

    // Update the task
    task = await Task.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      {
        new: true,
        runValidators: true
      }
    )
    .populate('assignedTo', 'name email');
    
    // Invalidate caches in the background
    await invalidateTaskCaches();
    
    // Check if the task is now overdue
    if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed') {
      task.status = 'overdue';
      await task.save();
    }

    return res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating task',
      error: error.message
    });
  }
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
/**
 * Delete a task
 * @param {Request & { user?: { id: string } }} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 */
exports.deleteTask = asyncHandler(async (req, res, next) => {
  try {
    console.log('=== DELETE TASK START ===');
    console.log('Request Params:', JSON.stringify(req.params, null, 2));
    console.log('Request User:', JSON.stringify(req.user, null, 2));

    const taskId = req.params.id;
    const userId = req.user?.id;

    console.log('Task ID:', taskId);
    console.log('User ID:', userId);

    // Validate user is authenticated
    if (!userId) {
      console.error('No user ID found in request');
      return next(new ErrorResponse('Not authenticated', 401));
    }

    // Validate task ID format
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      console.error('Invalid task ID:', taskId);
      return next(new ErrorResponse('Invalid task ID format', 400));
    }

    // Find the task first to check ownership
    const task = await Task.findById(taskId);
    
    if (!task) {
      console.error(`Task not found with id: ${taskId}`);
      return next(new ErrorResponse(`Task not found with id of ${taskId}`, 404));
    }

    console.log('Task found:', {
      id: task._id,
      title: task.title,
      user: task.user
    });

    // Verify task ownership or admin status
    const isAdmin = req.user?.userType === 'admin';
    const isOwner = task.user.toString() === userId;
    
    if (!isOwner && !isAdmin) {
      console.error(`User ${userId} is not authorized to delete task ${taskId} owned by ${task.user}`);
      return next(new ErrorResponse('Not authorized to delete this task', 403));
    }

    console.log('Attempting to delete task...');
    const deleteResult = await Task.deleteOne({ _id: taskId });
    
    console.log('Delete result:', deleteResult);

    if (deleteResult.deletedCount === 0) {
      console.error(`Failed to delete task ${taskId}`);
      return next(new ErrorResponse('Failed to delete task', 500));
    }

    // Invalidate caches in the background
    await invalidateTaskCaches();
    
    console.log('Task deleted successfully');
    return res.status(200).json({
      success: true,
      data: { id: taskId }
    });

  } catch (error) {
    console.error('Error in deleteTask:', {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    
    // Handle specific error types
    if (error.name === 'CastError') {
      return next(new ErrorResponse('Invalid task ID', 400));
    }
    
    if (error.name === 'ValidationError') {
      return next(new ErrorResponse(`Validation error: ${error.message}`, 400));
    }
    
    if (error.name === 'MongoServerError' && error.code === 11000) {
      return next(new ErrorResponse('Duplicate field value entered', 400));
    }
    
    // Default error response
    return next(new ErrorResponse('Error deleting task: ' + error.message, 500));
  }
});

// @desc    Upload tasks from file
// @route   POST /api/v1/tasks/upload
// @access  Private/Admin
exports.uploadTasksFromFile = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new ErrorResponse('Please upload a file', 400));
  }

  let tasksData;
  const filePath = req.file.path;
  const fileExt = path.extname(req.file.originalname).toLowerCase();

  try {
    // Parse the file based on its extension
    if (fileExt === '.csv') {
      tasksData = await parseFile.parseCSV(filePath);
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      tasksData = parseFile.parseExcel(filePath);
    } else {
      return next(new ErrorResponse('Unsupported file format', 400));
    }

    if (!Array.isArray(tasksData) || tasksData.length === 0) {
      return next(new ErrorResponse('No valid tasks found in the file', 400));
    }

    // Process and validate each task
    const processedTasks = [];
    const errors = [];

    for (let i = 0; i < tasksData.length; i++) {
      const taskData = tasksData[i];
      
      // Validate required fields
      if (!taskData.userId || !taskData.title) {
        errors.push(`Row ${i + 2}: Missing required fields (userId and title are required)`);
        continue;
      }

      // Validate title length
      if (taskData.title.length < 3 || taskData.title.length > 100) {
        errors.push(`Row ${i + 2}: Title must be between 3-100 characters`);
        continue;
      }

      // Validate MongoDB ID format
      if (!mongoose.Types.ObjectId.isValid(taskData.userId)) {
        errors.push(`Row ${i + 2}: Invalid user ID format`);
        continue;
      }

      // Check if user exists
      const user = await User.findById(taskData.userId);
      if (!user) {
        errors.push(`Row ${i + 2}: User with ID ${taskData.userId} not found`);
        continue;
      }

      // Create task object with default values
      const taskFields = {
        title: taskData.title,
        description: taskData.description || '',
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
        priority: ['low', 'medium', 'high'].includes(taskData.priority?.toLowerCase()) 
          ? taskData.priority.toLowerCase() 
          : 'medium',
        status: 'pending',
        assignedTo: taskData.userId,
        createdBy: req.user.id
      };

      // Validate and format due date
      if (taskFields.dueDate) {
        const parsedDate = new Date(taskFields.dueDate);
        if (Number.isNaN(parsedDate.getTime())) {
          errors.push(`Row ${i + 2}: Invalid due date format`);
          continue;
        }
        taskFields.dueDate = parsedDate;
      }

      processedTasks.push(taskFields);
    }

    if (errors.length > 0 && processedTasks.length === 0) {
      return next(new ErrorResponse(`Failed to process file: ${errors.join('; ')}`, 400));
    }

    // Insert valid tasks into the database
    const createdTasks = await Task.insertMany(processedTasks);

    // Invalidate caches in the background
    await invalidateTaskCaches();
    
    res.status(201).json({
      success: true,
      count: createdTasks.length,
      data: createdTasks,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    // Clean up the uploaded file in case of error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return next(new ErrorResponse(`Error processing file: ${error.message}`, 500));
  }
});

// @desc    Get task analytics
// @route   GET /api/tasks/analytics
// @access  Private
exports.getTaskAnalytics = asyncHandler(async (req, res, next) => {
  const stats = await Task.aggregate([
    {
      $match: { user: req.user.id }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalDuration: { $sum: '$duration' || 0 }
      }
    },
    {
      $group: {
        _id: null,
        totalTasks: { $sum: '$count' },
        stats: { $push: '$$ROOT' },
        totalDuration: { $sum: '$totalDuration' }
      }
    },
    {
      $addFields: {
        stats: {
          $map: {
            input: ['completed', 'in-progress', 'pending'],
            as: 'status',
            in: {
              $let: {
                vars: {
                  statusIndex: {
                    $indexOfArray: ['$stats._id', '$$status']
                  }
                },
                in: {
                  $cond: [
                    { $ne: ['$$statusIndex', -1] },
                    { $arrayElemAt: ['$stats', '$$statusIndex'] },
                    { _id: '$$status', count: 0, totalDuration: 0 }
                  ]
                }
              }
            }
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalTasks: 1,
        totalDuration: 1,
        stats: 1
      }
    }
  ]);

  // Get tasks by category
  const tasksByCategory = await Task.aggregate([
    {
      $match: { user: req.user.id }
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        count: 1
      }
    }
  ]);

  const result = {
    ...(stats[0] || { totalTasks: 0, totalDuration: 0, stats: [] }),
    byCategory: tasksByCategory
  };

  res.status(200).json({
    success: true,
    data: result
  });
});
