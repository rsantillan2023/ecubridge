const mongoose = require('mongoose');

const OperationSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  deviceId: {
    type: String,
    required: true,
    match: /^ECUBRIDGE-\d{4}$/,
    index: true
  },
  packageId: {
    type: String,
    default: null,
    index: true
  },
  type: {
    type: String,
    enum: ['flash', 'backup', 'verify'],
    required: true,
    index: true
  },
  operatorName: {
    type: String,
    default: null,
    maxlength: 100
  },
  startedAt: {
    type: Date,
    required: true,
    index: true
  },
  finishedAt: {
    type: Date,
    default: null,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'success', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  backupSha: {
    type: String,
    default: null,
    match: /^[a-f0-9]{64}$/
  },
  flashedSha: {
    type: String,
    default: null,
    match: /^[a-f0-9]{64}$/
  },
  logsPath: {
    type: String,
    default: null
  },
  errorMessage: {
    type: String,
    default: null,
    maxlength: 1000
  },
  metadata: {
    firmwareVersion: String,
    hardwareVersion: String,
    vin: String,
    ecuId: String,
    generation: String,
    model: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for duration
OperationSchema.virtual('duration').get(function() {
  if (!this.startedAt) return 0;
  const endTime = this.finishedAt || new Date();
  return Math.floor((endTime - this.startedAt) / 1000); // seconds
});

// Virtual for duration in minutes
OperationSchema.virtual('durationMinutes').get(function() {
  return Math.floor(this.duration / 60);
});

// Virtual for is active
OperationSchema.virtual('isActive').get(function() {
  return ['pending', 'in_progress'].includes(this.status);
});

// Virtual for is completed
OperationSchema.virtual('isCompleted').get(function() {
  return ['success', 'failed', 'cancelled'].includes(this.status);
});

// Indexes for performance
OperationSchema.index({ jobId: 1 });
OperationSchema.index({ deviceId: 1, createdAt: -1 });
OperationSchema.index({ status: 1, createdAt: -1 });
OperationSchema.index({ type: 1, createdAt: -1 });
OperationSchema.index({ startedAt: -1 });
OperationSchema.index({ finishedAt: -1 });

// Pre-save middleware
OperationSchema.pre('save', function(next) {
  // Set finishedAt when status changes to completed
  if (this.isModified('status') && this.isCompleted && !this.finishedAt) {
    this.finishedAt = new Date();
  }
  
  // Validate progress
  if (this.progress < 0 || this.progress > 100) {
    return next(new Error('Progress must be between 0 and 100'));
  }
  
  next();
});

// Static method to find by jobId
OperationSchema.statics.findByJobId = function(jobId) {
  return this.findOne({ jobId });
};

// Static method to find by device
OperationSchema.statics.findByDevice = function(deviceId, limit = 50) {
  return this.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to find active operations
OperationSchema.statics.findActive = function() {
  return this.find({ status: { $in: ['pending', 'in_progress'] } });
};

// Static method to find by status
OperationSchema.statics.findByStatus = function(status, limit = 100) {
  return this.find({ status })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to update progress
OperationSchema.statics.updateProgress = async function(jobId, progress, message = null) {
  const update = { progress };
  if (message) {
    update.$push = { 'metadata.progressMessages': { message, timestamp: new Date() } };
  }
  
  return this.findOneAndUpdate(
    { jobId },
    update,
    { new: true }
  );
};

// Static method to complete operation
OperationSchema.statics.completeOperation = async function(jobId, result, data = {}) {
  const update = {
    status: result,
    finishedAt: new Date(),
    ...data
  };
  
  return this.findOneAndUpdate(
    { jobId },
    update,
    { new: true }
  );
};

// Instance method to get summary
OperationSchema.methods.getSummary = function() {
  return {
    jobId: this.jobId,
    deviceId: this.deviceId,
    type: this.type,
    status: this.status,
    progress: this.progress,
    startedAt: this.startedAt,
    finishedAt: this.finishedAt,
    duration: this.duration,
    durationMinutes: this.durationMinutes,
    isActive: this.isActive,
    isCompleted: this.isCompleted
  };
};

// Instance method to get logs
OperationSchema.methods.getLogs = function() {
  return {
    jobId: this.jobId,
    logsPath: this.logsPath,
    errorMessage: this.errorMessage,
    backupSha: this.backupSha,
    flashedSha: this.flashedSha
  };
};

module.exports = mongoose.model('Operation', OperationSchema);
