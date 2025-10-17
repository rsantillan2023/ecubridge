const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  preferenceId: {
    type: String,
    required: true,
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
    required: true,
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    required: true,
    enum: ['ARS', 'USD', 'EUR'],
    default: 'ARS'
  },
  credits: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  mpPaymentId: {
    type: String,
    default: null,
    index: true
  },
  idempotencyKey: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  webhookData: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  confirmedAt: {
    type: Date,
    default: null
  },
  failedAt: {
    type: Date,
    default: null
  },
  failureReason: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for payment age
PaymentSchema.virtual('ageInMinutes').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60));
});

// Virtual for is expired
PaymentSchema.virtual('isExpired').get(function() {
  return this.status === 'pending' && this.ageInMinutes > 30; // 30 minutes timeout
});

// Indexes for performance
PaymentSchema.index({ paymentId: 1 });
PaymentSchema.index({ deviceId: 1, status: 1 });
PaymentSchema.index({ mpPaymentId: 1 });
PaymentSchema.index({ idempotencyKey: 1 });
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ createdAt: -1 });

// Pre-save middleware
PaymentSchema.pre('save', function(next) {
  // Set confirmedAt when status changes to confirmed
  if (this.isModified('status') && this.status === 'confirmed') {
    this.confirmedAt = new Date();
  }
  
  // Set failedAt when status changes to failed
  if (this.isModified('status') && this.status === 'failed') {
    this.failedAt = new Date();
  }
  
  next();
});

// Static method to find by paymentId
PaymentSchema.statics.findByPaymentId = function(paymentId) {
  return this.findOne({ paymentId });
};

// Static method to find by MercadoPago payment ID
PaymentSchema.statics.findByMpPaymentId = function(mpPaymentId) {
  return this.findOne({ mpPaymentId });
};

// Static method to find by idempotency key
PaymentSchema.statics.findByIdempotencyKey = function(idempotencyKey) {
  return this.findOne({ idempotencyKey });
};

// Static method to find pending payments for device
PaymentSchema.statics.findPendingForDevice = function(deviceId) {
  return this.find({ 
    deviceId, 
    status: 'pending',
    createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) } // Last 30 minutes
  });
};

// Static method to mark as confirmed
PaymentSchema.statics.markAsConfirmed = async function(paymentId, mpPaymentId, webhookData) {
  return this.findOneAndUpdate(
    { paymentId },
    {
      status: 'confirmed',
      mpPaymentId,
      webhookData,
      confirmedAt: new Date()
    },
    { new: true }
  );
};

// Static method to mark as failed
PaymentSchema.statics.markAsFailed = async function(paymentId, reason) {
  return this.findOneAndUpdate(
    { paymentId },
    {
      status: 'failed',
      failureReason: reason,
      failedAt: new Date()
    },
    { new: true }
  );
};

// Instance method to check if payment is valid
PaymentSchema.methods.isValid = function() {
  return this.status === 'pending' && !this.isExpired;
};

// Instance method to get payment summary
PaymentSchema.methods.getSummary = function() {
  return {
    paymentId: this.paymentId,
    deviceId: this.deviceId,
    packageId: this.packageId,
    price: this.price,
    currency: this.currency,
    credits: this.credits,
    status: this.status,
    createdAt: this.createdAt,
    isExpired: this.isExpired
  };
};

module.exports = mongoose.model('Payment', PaymentSchema);