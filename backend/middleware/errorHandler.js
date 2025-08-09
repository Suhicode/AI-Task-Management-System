const { 
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  TooManyRequestsError,
  InternalServerError
} = require('../utils/errorResponse');
const path = require('node:path');
const logger = require(path.join(__dirname, '..', 'utils', 'logger'));

/**
 * Error handling middleware that formats errors consistently
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 server error
  let error = { ...err };
  error.message = err.message;
  error.stack = process.env.NODE_ENV === 'development' ? err.stack : undefined;

  // Log the error
  logger.error({
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
    user: req.user ? req.user.id : 'unauthenticated'
  });

  // Handle specific error types
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new NotFoundError(message);
  }

  // Handle mongoose validation errors
  if (err.name === 'ValidationError') {
    const message = 'Validation failed';
    const errors = {};
    
    for (const key of Object.keys(err.errors)) {
      errors[key] = err.errors[key].message;
    }
    
    error = new ValidationError(message, errors);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new UnauthorizedError(message);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new UnauthorizedError(message);
  }

  // Handle rate limit errors
  if (err.name === 'RateLimitError') {
    const message = 'Too many requests, please try again later';
    error = new TooManyRequestsError(message);
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate field value: ${field}. Please use another value.`;
    error = new ConflictError(message);
  }

  // Ensure we have a status code
  const statusCode = error.statusCode || 500;
  
  // Format the error response
  const response = {
    success: false,
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: error.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    }
  };

  // Add validation errors if they exist
  if (error.errors) {
    response.error.details = error.errors;
  }

  // Log the error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', error);
  }

  // Send the response
  res.status(statusCode).json(response);
};

module.exports = errorHandler;
