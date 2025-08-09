class ErrorResponse extends Error {
  constructor(message, statusCode = 500, code = null, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || this.constructor.name;
    this.errors = errors;
    
    // Capture stack trace, excluding constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }

  // Common error types as static methods for consistency
  static badRequest(message = 'Bad Request', errors = null) {
    return new this(message, 400, 'BAD_REQUEST', errors);
  }

  static unauthorized(message = 'Not Authorized') {
    return new this(message, 401, 'UNAUTHORIZED');
  }

  static forbidden(message = 'Forbidden') {
    return new this(message, 403, 'FORBIDDEN');
  }

  static notFound(message = 'Resource Not Found') {
    return new this(message, 404, 'NOT_FOUND');
  }

  static conflict(message = 'Conflict') {
    return new this(message, 409, 'CONFLICT');
  }

  static validationError(message = 'Validation Error', errors = null) {
    return new this(message, 422, 'VALIDATION_ERROR', errors);
  }

  static tooManyRequests(message = 'Too Many Requests') {
    return new this(message, 429, 'TOO_MANY_REQUESTS');
  }

  static serverError(message = 'Internal Server Error') {
    return new this(message, 500, 'INTERNAL_SERVER_ERROR');
  }

  // Format error for API response
  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        ...(this.errors && { details: this.errors })
      }
    };
  }
}

// Custom error classes for specific error types
class BadRequestError extends ErrorResponse {
  constructor(message = 'Bad Request', errors = null) {
    super(message, 400, 'BAD_REQUEST', errors);
  }
}

class UnauthorizedError extends ErrorResponse {
  constructor(message = 'Not Authorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends ErrorResponse {
  constructor(message = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

class NotFoundError extends ErrorResponse {
  constructor(message = 'Resource Not Found') {
    super(message, 404, 'NOT_FOUND');
  }
}

class ConflictError extends ErrorResponse {
  constructor(message = 'Conflict') {
    super(message, 409, 'CONFLICT');
  }
}

class ValidationError extends ErrorResponse {
  constructor(message = 'Validation Error', errors = null) {
    super(message, 422, 'VALIDATION_ERROR', errors);
  }
}

class TooManyRequestsError extends ErrorResponse {
  constructor(message = 'Too Many Requests') {
    super(message, 429, 'TOO_MANY_REQUESTS');
  }
}

class InternalServerError extends ErrorResponse {
  constructor(message = 'Internal Server Error') {
    super(message, 500, 'INTERNAL_SERVER_ERROR');
  }
}

module.exports = {
  ErrorResponse,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  TooManyRequestsError,
  InternalServerError
};
