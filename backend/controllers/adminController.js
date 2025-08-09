const User = require('../models/User');
const Task = require('../models/Task');
const ErrorResponse = require('../utils/errorResponse');
const { cache } = require('../utils/cache');

// Cache TTL in seconds (5 minutes)
const CACHE_TTL = 300;

// @desc    Get dashboard statistics
// @route   GET /api/v1/admin/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  const cacheKey = `admin:dashboard:stats`;

  try {
    // Try to get cached data first
    const cachedData = await cache.get(cacheKey);
    
    if (cachedData) {
      return res.status(200).json({
        success: true,
        data: cachedData,
        fromCache: true
      });
    }

    // If no cache, fetch fresh data
    const [
      totalUsers,
      totalTasks,
      taskStatusCounts,
      recentUsers
    ] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      User.find()
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    // Convert task status counts to an object
    const statusCounts = {};
    for (const item of taskStatusCounts) {
      statusCounts[item._id] = item.count;
    }

    // Calculate statistics
    const stats = {
      totalUsers,
      totalTasks,
      completedTasks: statusCounts.completed || 0,
      inProgressTasks: statusCounts['in-progress'] || 0,
      pendingTasks: statusCounts.pending || 0,
      overdueTasks: statusCounts.overdue || 0,
      activeUsers: recentUsers.length,
      recentUsers: recentUsers.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      })),
      lastUpdated: new Date().toISOString()
    };

    // Cache the result
    await cache.set(cacheKey, stats, CACHE_TTL);

    res.status(200).json({
      success: true,
      data: stats,
      fromCache: false
    });
  } catch (err) {
    console.error('Error getting dashboard stats:', err);
    next(new ErrorResponse('Server Error', 500));
  }
};

/**
 * Invalidate dashboard stats cache
 * Call this function when relevant data changes
 */
exports.invalidateDashboardCache = async () => {
  const cacheKey = 'admin:dashboard:stats';
  await cache.del(cacheKey);
};
