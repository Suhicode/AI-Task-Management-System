const express = require('express');
const { getTaskAnalytics } = require('../controllers/tasks');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(protect, getTaskAnalytics);

module.exports = router;
