const mongoose = require('mongoose');

const DeviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  productionDate: {
    type: Date,
    required: true
  },
  factorySite: {
    type: String,
    required: true
  },
  manufacturerEmail: {
    type: String,
    required: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  status: {
    type: String,
    enum: ['available', 'en_cliente', 'maintenance'],
    default: 'available',
    index: true
  },
  credits: {
    type: Number,
    default: 10,
    min: 0
  },
  reservedCredits: {
    type: Number,
    default: 0,
    min: 0
  },
  assignedAt: {
    type: Date,
    default: null
  },
  lastPaymentRef: {
    type: String,
    default: null
  },
  provisionToken: {
    type: String,
    required: true,
    select: false // Don't include in queries by default for security
  },
  assignedAt: {
    type: Date,
    default: null
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  metadata: {
    firmwareVersion: String,
    hardwareVersion: String,
    lastOperation: Date,
    totalOperations: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for available credits
DeviceSchema.virtual('availableCredits').get(function() {
  return this.credits - this.reservedCredits;
});

// Indexes for performance
DeviceSchema.index({ deviceId: 1 });
DeviceSchema.index({ status: 1 });
DeviceSchema.index({ assignedAt: 1 });
DeviceSchema.index({ createdAt: -1 });

// Pre-save middleware
DeviceSchema.pre('save', function(next) {
  // Ensure reserved credits don't exceed total credits
  if (this.reservedCredits > this.credits) {
    return next(new Error('Reserved credits cannot exceed total credits'));
  }
  
  // Update lastSeen on status change
  if (this.isModified('status')) {
    this.lastSeen = new Date();
  }
  
  next();
});

// Static method to find by deviceId
DeviceSchema.statics.findByDeviceId = function(deviceId) {
  return this.findOne({ deviceId });
};

// Static method to reserve credits
DeviceSchema.statics.reserveCredits = async function(deviceId, credits) {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const device = await this.findOne({ deviceId }).session(session);
      if (!device) {
        throw new Error('Device not found');
      }
      
      if (device.availableCredits < credits) {
        throw new Error('Insufficient credits');
      }
      
      device.reservedCredits += credits;
      await device.save({ session });
    });
  } finally {
    await session.endSession();
  }
};

// Static method to release credits
DeviceSchema.statics.releaseCredits = async function(deviceId, credits) {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const device = await this.findOne({ deviceId }).session(session);
      if (!device) {
        throw new Error('Device not found');
      }
      
      device.reservedCredits = Math.max(0, device.reservedCredits - credits);
      await device.save({ session });
    });
  } finally {
    await session.endSession();
  }
};

// Static method to commit credits (convert reserved to actual charge)
DeviceSchema.statics.commitCredits = async function(deviceId, credits) {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const device = await this.findOne({ deviceId }).session(session);
      if (!device) {
        throw new Error('Device not found');
      }
      
      if (device.reservedCredits < credits) {
        throw new Error('Insufficient reserved credits');
      }
      
      device.credits -= credits;
      device.reservedCredits -= credits;
      device.metadata.totalOperations += 1;
      device.metadata.lastOperation = new Date();
      
      await device.save({ session });
    });
  } finally {
    await session.endSession();
  }
};

module.exports = mongoose.model('Device', DeviceSchema);
