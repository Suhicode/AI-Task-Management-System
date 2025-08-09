const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: [true, 'Please provide an action'],
    enum: ['create', 'read', 'update', 'delete', 'login', 'logout', 'register', 'password_reset']
  },
  entity: {
    type: String,
    required: [true, 'Please provide an entity type'],
    enum: ['user', 'task', 'admin', 'auth']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Please provide an entity ID']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide a user']
  },
  userRole: {
    type: String,
    enum: ['user', 'admin'],
    required: true
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for faster querying
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ entity: 1, entityId: 1 });
AuditLogSchema.index({ user: 1 });
AuditLogSchema.index({ timestamp: -1 });

// Static method to log actions
AuditLogSchema.statics.logAction = async function(logData) {
  try {
    const {
      action,
      entity,
      entityId,
      user,
      userRole,
      ipAddress,
      userAgent,
      status = 'success',
      metadata = {}
    } = logData;

    const auditLog = new this({
      action,
      entity,
      entityId,
      user,
      userRole,
      ipAddress,
      userAgent,
      status,
      metadata
    });

    await auditLog.save();
    return auditLog;
  } catch (error) {
    console.error('Error logging action:', error);
    throw error;
  }
};

module.exports = mongoose.model('AuditLog', AuditLogSchema);
