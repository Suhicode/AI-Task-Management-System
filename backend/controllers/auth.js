const path = require('node:path');
const fs = require('node:fs');
const User = require('../models/User');
const Admin = require('../models/Admin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Create user
  const user = await User.create({
    name,
    email,
    password
  });

  // Create token
  const token = user.getSignedJwtToken();

  // Remove password from response
  user.password = undefined;

  res.status(200).json({ 
    success: true, 
    data: {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        preferences: user.preferences
      }
    } 
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  try {
    console.log('Login request received:', req.body);
    console.log('Request headers:', req.headers);
    
    // Set explicit CORS headers
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Credentials', 'true');
    
    const { email, password } = req.body;

    // Validate email and password
    if (!email || !password) {
      console.log('Login failed: Email or password missing');
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password',
      });
    }

    console.log(`Attempting login for email: ${email}`);

    // Check for user
    let user = await User.findOne({ email }).select('+password');
    let userType = 'user';
    let isAdmin = false;
    
    // If not found in User collection, check Admin collection
    if (!user) {
      console.log(`User not found in User collection, checking Admin collection for email: ${email}`);
      user = await Admin.findOne({ email }).select('+password');
      if (user) {
        userType = 'admin';
        isAdmin = true;
        console.log(`User found in Admin collection with ID: ${user._id}`);
      }
    } else {
      console.log(`User found in User collection with ID: ${user._id}`);
    }
    
    // If no user found in either collection
    if (!user) {
      console.log(`Login failed: No user found with email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }
    
    console.log(`Checking password for ${userType} with email: ${email}`);
    console.log(`Password hash exists: ${!!user.password}`);
    
    // Check if password matches
    const isMatch = await user.matchPassword(password);
    
    if (!isMatch) {
      console.log(`Login failed: Password does not match for email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }
    
    console.log(`Login successful for ${userType}: ${user.email}`);
    
    // Create token
    const token = user.getSignedJwtToken();
    console.log(`Generated JWT token: ${token.substring(0, 20)}...`);
    
    // Prepare user data for response
    const userData = {
      _id: user._id,
      email: user.email,
      role: userType === 'admin' ? 'admin' : (user.role || 'user'),
      isAdmin: isAdmin,
      userType: userType
    };
    
    console.log('User data prepared:', userData);
    
    // Add additional fields if they exist
    if (user.name) userData.name = user.name;
    if (user.avatar) userData.avatar = user.avatar;
    if (user.preferences) userData.preferences = user.preferences;

    const responseData = { 
      success: true, 
      data: {
        token,
        user: userData
      } 
    };
    
    console.log('Sending login response with status 200');
    return res.status(200).json(responseData);
  } catch (error) {
    console.error('Login error:', error);
    return next(new ErrorResponse(`Login failed: ${error.message}`, 500));
  }
});

// yousuf suhail
// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  console.log('=== Get Current User ===');
  console.log('Request user:', {
    id: req.user.id || req.user._id,
    userType: req.user.userType,
    role: req.user.role
  });

  try {
    // Use the user already attached to the request by the auth middleware
    const user = req.user;
    
    if (!user) {
      console.error('User not found in request');
      return next(new ErrorResponse('User not found', 404));
    }

    // Prepare user data to send back
    const userData = {
      _id: user._id || user.id,
      name: user.name || 'User',
      email: user.email || 'no-email',
      role: user.role || (user.userType === 'admin' ? 'admin' : 'user'),
      userType: user.userType,
      preferences: user.preferences || {},
      avatar: user.avatar || ''
    };
    
    res.status(200).json({
      success: true,
      data: {
        user: userData
      }
    });
  } catch (error) {
    console.error('Error in getMe:', error);
    return next(new ErrorResponse('Failed to retrieve user information', 500));
  }
});

// @desc    Update user profile
// @route   PUT /api/auth/me
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const { name, email, preferences } = req.body;
  
  // Build update object with only the fields that are provided
  const fieldsToUpdate = {};
  if (name) fieldsToUpdate.name = name;
  if (email) fieldsToUpdate.email = email;
  
  // Handle preferences update if provided
  if (preferences) {
    fieldsToUpdate['preferences.darkMode'] = preferences.darkMode !== undefined 
      ? preferences.darkMode 
      : false;
    fieldsToUpdate['preferences.notifications'] = preferences.notifications !== undefined 
      ? preferences.notifications 
      : true;
    if (preferences.language) fieldsToUpdate['preferences.language'] = preferences.language;
    if (preferences.timezone) fieldsToUpdate['preferences.timezone'] = preferences.timezone;
  }

  console.log('Updating user with fields:', fieldsToUpdate);

  const user = await User.findByIdAndUpdate(
    req.user.id, 
    { $set: fieldsToUpdate },
    {
      new: true,
      runValidators: true
    }
  ).select('-password');

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Upload user avatar
// @route   POST /api/v1/auth/avatar
// @access  Private
exports.uploadAvatar = asyncHandler(async (req, res, next) => {
  console.log('=== Starting avatar upload ===');
  console.log('Request body keys:', Object.keys(req.body));
  console.log('Request files:', req.files);
  console.log('Request file:', req.file);
  
  try {
    if (!req.file) {
      console.error('No file received in request');
      return next(new ErrorResponse('No file uploaded. Please select an image file (JPG, PNG, etc.)', 400));
    }

    console.log('Processing file upload for user:', req.user.id);
    console.log('Uploaded file details:', {
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      encoding: req.file.encoding,
      mimetype: req.file.mimetype,
      size: req.file.size,
      destination: req.file.destination,
      filename: req.file.filename,
      path: req.file.path
    });

    // Verify the uploaded file is an image
    if (!req.file.mimetype.startsWith('image/')) {
      console.error('Invalid file type:', req.file.mimetype);
      // Delete the uploaded file if it's not an image
      fs.unlinkSync(req.file.path);
      return next(new ErrorResponse('Only image files are allowed', 400));
    }

    // Find the user
    const user = await User.findById(req.user.id);
    if (!user) {
      console.error('User not found:', req.user.id);
      // Clean up the uploaded file if user not found
      fs.unlinkSync(req.file.path);
      return next(new ErrorResponse('User not found', 404));
    }
    
    // Delete old avatar if exists
    if (user.avatar) {
      try {
        const oldAvatarPath = path.join(__dirname, '..', 'public', user.avatar);
        console.log('Old avatar path to delete:', oldAvatarPath);
        
        if (fs.existsSync(oldAvatarPath)) {
          console.log('Deleting old avatar...');
          fs.unlinkSync(oldAvatarPath);
          console.log('Old avatar deleted successfully');
        } else {
          console.log('Old avatar file not found at path:', oldAvatarPath);
        }
      } catch (error) {
        console.error('Error deleting old avatar:', error);
        // Continue with upload even if old avatar deletion fails
      }
    }

    // Construct the new avatar URL
    const avatarPath = `/uploads/avatars/${req.file.filename}`;
    console.log('Setting new avatar path in database:', avatarPath);
    
    // Update user document
    user.avatar = avatarPath;
    await user.save();
    console.log('User document updated with new avatar path');

    // Ensure the uploads directory exists
    const uploadsDir = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
    if (!fs.existsSync(uploadsDir)) {
      console.log(`Creating upload directory: ${uploadsDir}`);
      try {
        fs.mkdirSync(uploadsDir, { recursive: true });
      } catch (dirError) {
        console.error('Error creating uploads directory:', dirError);
        return next(new ErrorResponse('Error creating uploads directory', 500));
      }
    }
    
    // Verify the file exists at the expected location
    const fullAvatarPath = path.join(__dirname, '..', 'public', avatarPath);
    if (!fs.existsSync(fullAvatarPath)) {
      console.error('Error: Uploaded file not found at expected location:', fullAvatarPath);
      return next(new ErrorResponse('Error processing uploaded file', 500));
    }

    console.log('Avatar upload successful');
    res.status(200).json({
      success: true,
      data: {
        avatarUrl: avatarPath,
        message: 'Avatar uploaded successfully'
      }
    });
  } catch (error) {
    console.error('Error in uploadAvatar:', error);
    
    // Clean up the uploaded file if an error occurred
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
        console.log('Cleaned up uploaded file after error');
      } catch (cleanupError) {
        console.error('Error cleaning up uploaded file:', cleanupError);
      }
    }
    
    next(new ErrorResponse('Error uploading avatar. Please try again.', 500));
  }
});
