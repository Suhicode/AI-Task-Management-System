const Admin = require('../models/Admin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Login admin
// @route   POST /api/v1/auth/admin/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt for email:', email);

    // Validate email & password
    if (!email || !password) {
      console.log('Missing email or password');
      return next(new ErrorResponse('Please provide an email and password', 400));
    }

    // Check for admin
    console.log('Looking for admin with email:', email);
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      console.log('No admin found with email:', email);
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    console.log('Admin found, checking password...');
    // Check if password matches
    const isMatch = await admin.matchPassword(password);

    if (!isMatch) {
      console.log('Invalid password for admin:', email);
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    console.log('Login successful for admin:', email);
    sendTokenResponse(admin, 200, res);
  } catch (error) {
    console.error('Login error:', error);
    next(new ErrorResponse('Server error', 500));
  }
});

// Get token from model, create cookie and send response
const sendTokenResponse = (admin, statusCode, res) => {
  try {
    console.log('Generating JWT token for admin:', admin.email);
    
    // Create token
    const token = admin.getSignedJwtToken();
    console.log('Generated token:', token);

    // Prepare cookie options
    const cookieExpireDays = process.env.JWT_COOKIE_EXPIRE || 30; // Default to 30 days
    const options = {
      expires: new Date(
        Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000
      ),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    };

    console.log('Sending response with token...');
    
    res
      .status(statusCode)
      .cookie('token', token, options)
      .json({
        success: true,
        token,
        role: admin.role
      });
  } catch (error) {
    console.error('Error in sendTokenResponse:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating authentication token'
    });
  }
};

// @desc    Get current logged in admin
// @route   GET /api/v1/auth/admin/me
// @access   Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const admin = await Admin.findById(req.user.id);

  res.status(200).json({
    success: true,
    data: admin
  });
});

// @desc    Logout admin / clear cookie
// @route   GET /api/v1/auth/admin/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});
