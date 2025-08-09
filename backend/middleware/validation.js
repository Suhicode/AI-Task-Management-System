const Joi = require('joi');
const { ValidationError } = require('../utils/errorResponse');

// Common validation schemas
const objectId = Joi.string().pattern(/^[0-9a-fA-F]{24}$/, 'valid ObjectId');
const statusValues = ['pending', 'in-progress', 'completed', 'overdue'];
const priorityValues = ['low', 'medium', 'high'];
const categoryValues = ['work', 'personal', 'shopping', 'health', 'other'];

// Task creation schema
const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100).required()
    .messages({
      'string.empty': 'Title is required',
      'string.min': 'Title must be at least 3 characters long',
      'string.max': 'Title cannot exceed 100 characters',
      'any.required': 'Title is required'
    }),
  description: Joi.string().trim().max(500)
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),
  assignedTo: objectId.required()
    .messages({
      'string.pattern.name': 'Invalid user ID format',
      'any.required': 'Assigned user is required'
    }),
  status: Joi.string().valid(...statusValues).default('pending'),
  priority: Joi.string().valid(...priorityValues).default('medium'),
  category: Joi.string().valid(...categoryValues).default('other'),
  dueDate: Joi.date().iso().greater('now')
    .messages({
      'date.base': 'Invalid date format',
      'date.greater': 'Due date must be in the future'
    }),
  duration: Joi.number().integer().min(1)
    .messages({
      'number.base': 'Duration must be a number',
      'number.integer': 'Duration must be an integer',
      'number.min': 'Duration must be at least 1 minute'
    })
});

// Task update schema (all fields optional but with same validations)
const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100)
    .messages({
      'string.empty': 'Title cannot be empty',
      'string.min': 'Title must be at least 3 characters long',
      'string.max': 'Title cannot exceed 100 characters'
    }),
  description: Joi.string().trim().max(500)
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),
  assignedTo: objectId
    .messages({
      'string.pattern.name': 'Invalid user ID format'
    }),
  status: Joi.string().valid(...statusValues),
  priority: Joi.string().valid(...priorityValues),
  category: Joi.string().valid(...categoryValues),
  dueDate: Joi.date().iso()
    .messages({
      'date.base': 'Invalid date format'
    }),
  duration: Joi.number().integer().min(1)
    .messages({
      'number.base': 'Duration must be a number',
      'number.integer': 'Duration must be an integer',
      'number.min': 'Duration must be at least 1 minute'
    })
}).min(1); // At least one field is required for update

// User creation schema
const createUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required()
    .messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 50 characters',
      'any.required': 'Name is required'
    }),
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Please provide a valid email',
      'string.empty': 'Email is required',
      'any.required': 'Email is required'
    }),
  password: Joi.string().min(6).required()
    .messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 6 characters long',
      'any.required': 'Password is required'
    }),
  role: Joi.string().valid('user', 'admin').default('user')
});

// Validation middleware factory
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // Return all errors, not just the first one
      allowUnknown: true, // Allow unknown properties that aren't in the schema
      stripUnknown: true // Remove unknown properties
    });

    if (error) {
      const errorDetails = error.details.reduce((acc, detail) => {
        const key = detail.path.join('.');
        acc[key] = detail.message;
        return acc;
      }, {});
      return next(new ValidationError('Validation failed', errorDetails));
    }

    // Replace the request body with the validated and sanitized value
    req[property] = value;
    next();
  };
};

module.exports = {
  validate,
  schemas: {
    createTask: createTaskSchema,
    updateTask: updateTaskSchema,
    createUser: createUserSchema
  }
};
