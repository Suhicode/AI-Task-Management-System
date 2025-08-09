const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const ErrorResponse = require('../utils/errorResponse');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  
  console.log(`[${new Date().toISOString()}] Auth check for: ${req.method} ${req.originalUrl}`);
  console.log('Auth header:', authHeader ? 'Present' : 'Missing');

  try {
    // Get token from header
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
      console.error('No token provided');
      return next(new ErrorResponse('Not authorized to access this route - No token provided', 401));
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Decoded token:', { userId: decoded?.id, iat: decoded?.iat });
    } catch (jwtError) {
      console.error('JWT verification failed:', {
        error: jwtError.message,
        token: `${token.substring(0, 10)}...` // Log first 10 chars of token for debugging
      });
      return next(new ErrorResponse('Not authorized - Invalid token', 401));
    }

        // Try to find user in Admin collection first, then in User collection
    console.log(`Looking for user with ID: ${decoded.id}`);
    
    let user = await Admin.findById(decoded.id).select('-password');
    let userType = 'admin';
    
    if (user) {
      console.log(`Found user in Admin collection: ${user.email}`);
    } else {
      console.log(`User not found in Admin collection, checking User collection...`);
      user = await User.findById(decoded.id).select('-password');
      userType = 'user';
      
      if (user) {
        console.log(`Found user in User collection: ${user.email}`);
      } else {
        console.log(`User not found in either collection for ID: ${decoded.id}`);
      }
    }
    
    if (!user) {
      console.error('User not found for token');
      return next(new ErrorResponse('Not authorized - User not found', 401));
    }

    // Convert to plain object and add userType
    const userObj = user.toObject();
    userObj.userType = userType;
    
    // Add user to request object
    req.user = userObj;
    console.log(`User authenticated: ${user._id} (${user.email})`);
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', {
      error: error.message,
      stack: error.stack,
      url: req.originalUrl,
      method: req.method,
      headers: req.headers
    });
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    // For admin routes, ensure the user is an admin
    if (req.user.userType !== 'admin') {
      return next(
        new ErrorResponse(
          'Not authorized to access admin routes',
          403
        )
      );
    }
    
    // If specific roles are provided, check if user has one of them
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    
    next();
  };
};
