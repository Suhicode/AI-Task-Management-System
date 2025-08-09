const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a task title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  assignedTo: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Please assign the task to a user']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'overdue'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['work', 'personal', 'shopping', 'health', 'other'],
    default: 'other'
  },
  duration: {
    // Duration in minutes
    type: Number,
    min: [1, 'Duration must be at least 1 minute']
  },
  dueDate: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Set timestamps and handle status changes
TaskSchema.pre('save', function(next) {
  const now = Date.now();
  
  // Set completedAt when task is marked as completed
  if (this.isModified('status') && this.status === 'completed' && !this.completedAt) {
    this.completedAt = now;
  }
  
  // Check for overdue tasks
  if (this.dueDate && new Date(this.dueDate) < now && this.status !== 'completed') {
    this.status = 'overdue';
  }
  
  next();
});

// Add indexes for common queries
TaskSchema.index({ user: 1 }); // For finding all tasks for a user
TaskSchema.index({ status: 1 }); // For filtering by status
TaskSchema.index({ assignedTo: 1 }); // For finding tasks assigned to a user
TaskSchema.index({ dueDate: 1 }); // For sorting by due date
TaskSchema.index({ createdAt: -1 }); // For getting most recent tasks first
TaskSchema.index({ priority: 1 }); // For filtering by priority
TaskSchema.index({ 
  title: 'text',
  description: 'text' 
}); // For text search on title and description

// Compound indexes for common query patterns
TaskSchema.index({ user: 1, status: 1 }); // User's tasks by status
TaskSchema.index({ user: 1, dueDate: 1 }); // User's tasks by due date
TaskSchema.index({ 
  user: 1, 
  status: 1, 
  dueDate: 1 
}); // User's tasks by status and due date

module.exports = mongoose.model('Task', TaskSchema);
