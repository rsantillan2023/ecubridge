const mongoose = require('mongoose');

const CreditTransactionSchema = new mongoose.Schema({
  transactionId: {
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
  paymentId: {
    type: String,
    default: null,
    index: true
  },
  type: {
    type: String,
    enum: ['purchase', 'charge', 'refund'],
    required: true,
    index: true
  },
  creditsDelta: {
    type: Number,
    required: true
  },
  balanceBefore: {
    type: Number,
    required: true,
    min: 0
  },
  balanceAfter: {
    type: Number,
    required: true,
    min: 0
  },
  reason: {
    type: String,
    required: true,
    maxlength: 500
  },
  metadata: {
    operationId: String,
    packageId: String,
    operatorName: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for transaction age
CreditTransactionSchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for is recent
CreditTransactionSchema.virtual('isRecent').get(function() {
  return this.ageInDays < 7;
});

// Indexes for performance
CreditTransactionSchema.index({ transactionId: 1 });
CreditTransactionSchema.index({ deviceId: 1, createdAt: -1 });
CreditTransactionSchema.index({ type: 1, createdAt: -1 });
CreditTransactionSchema.index({ paymentId: 1 });
CreditTransactionSchema.index({ createdAt: -1 });

// Static method to find by device
CreditTransactionSchema.statics.findByDevice = function(deviceId, limit = 50) {
  return this.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to find by payment
CreditTransactionSchema.statics.findByPayment = function(paymentId) {
  return this.find({ paymentId });
};

// Static method to get device balance
CreditTransactionSchema.statics.getDeviceBalance = async function(deviceId) {
  const transactions = await this.find({ deviceId }).sort({ createdAt: -1 });
  if (transactions.length === 0) return 0;
  return transactions[0].balanceAfter;
};

// Static method to create transaction
CreditTransactionSchema.statics.createTransaction = async function(data) {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      // Get current balance
      const currentBalance = await this.getDeviceBalance(data.deviceId);
      
      // Calculate new balance
      const newBalance = currentBalance + data.creditsDelta;
      
      if (newBalance < 0) {
        throw new Error('Insufficient credits for transaction');
      }
      
      // Create transaction
      const transaction = new this({
        ...data,
        balanceBefore: currentBalance,
        balanceAfter: newBalance
      });
      
      await transaction.save({ session });
      
      return transaction;
    });
  } finally {
    await session.endSession();
  }
};

// Instance method to get summary
CreditTransactionSchema.methods.getSummary = function() {
  return {
    transactionId: this.transactionId,
    deviceId: this.deviceId,
    type: this.type,
    creditsDelta: this.creditsDelta,
    balanceBefore: this.balanceBefore,
    balanceAfter: this.balanceAfter,
    reason: this.reason,
    createdAt: this.createdAt,
    ageInDays: this.ageInDays
  };
};

module.exports = mongoose.model('CreditTransaction', CreditTransactionSchema);