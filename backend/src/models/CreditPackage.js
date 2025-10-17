const mongoose = require('mongoose');

const CreditPackageSchema = new mongoose.Schema({
  packageId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  price: {
    type: Number,
    required: true,
    min: 1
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
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  metadata: {
    category: {
      type: String,
      enum: ['basic', 'standard', 'premium', 'professional', 'enterprise'],
      default: 'basic'
    },
    features: [String],
    discountPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    maxPurchases: Number,
    validUntil: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for effective price
CreditPackageSchema.virtual('effectivePrice').get(function() {
  if (this.metadata.discountPercentage > 0) {
    return this.price * (1 - this.metadata.discountPercentage / 100);
  }
  return this.price;
});

// Virtual for savings
CreditPackageSchema.virtual('savings').get(function() {
  if (this.metadata.discountPercentage > 0) {
    return this.price - this.effectivePrice;
  }
  return 0;
});

// Virtual for price per credit
CreditPackageSchema.virtual('pricePerCredit').get(function() {
  return this.effectivePrice / this.credits;
});

// Virtual for is valid
CreditPackageSchema.virtual('isValid').get(function() {
  if (!this.active) return false;
  if (this.metadata.validUntil && this.metadata.validUntil < new Date()) return false;
  return true;
});

// Indexes for performance
CreditPackageSchema.index({ packageId: 1 });
CreditPackageSchema.index({ active: 1, createdAt: -1 });
CreditPackageSchema.index({ price: 1 });
CreditPackageSchema.index({ credits: 1 });
CreditPackageSchema.index({ 'metadata.category': 1 });

// Pre-save middleware
CreditPackageSchema.pre('save', function(next) {
  // Validate discount percentage
  if (this.metadata.discountPercentage < 0 || this.metadata.discountPercentage > 100) {
    return next(new Error('Discount percentage must be between 0 and 100'));
  }
  
  // Validate price
  if (this.price <= 0) {
    return next(new Error('Price must be greater than 0'));
  }
  
  // Validate credits
  if (this.credits <= 0) {
    return next(new Error('Credits must be greater than 0'));
  }
  
  next();
});

// Static method to find active packages
CreditPackageSchema.statics.findActive = function() {
  return this.find({ 
    active: true,
    $or: [
      { 'metadata.validUntil': { $exists: false } },
      { 'metadata.validUntil': { $gt: new Date() } }
    ]
  }).sort({ price: 1 });
};

// Static method to find by category
CreditPackageSchema.statics.findByCategory = function(category) {
  return this.find({ 
    active: true,
    'metadata.category': category
  }).sort({ price: 1 });
};

// Static method to find by price range
CreditPackageSchema.statics.findByPriceRange = function(minPrice, maxPrice) {
  return this.find({
    active: true,
    price: { $gte: minPrice, $lte: maxPrice }
  }).sort({ price: 1 });
};

// Static method to find best value
CreditPackageSchema.statics.findBestValue = function() {
  return this.find({ active: true })
    .sort({ pricePerCredit: 1 })
    .limit(1);
};

// Instance method to get summary
CreditPackageSchema.methods.getSummary = function() {
  return {
    packageId: this.packageId,
    name: this.name,
    description: this.description,
    price: this.price,
    effectivePrice: this.effectivePrice,
    currency: this.currency,
    credits: this.credits,
    pricePerCredit: this.pricePerCredit,
    savings: this.savings,
    category: this.metadata.category,
    isValid: this.isValid
  };
};

// Instance method to calculate discount
CreditPackageSchema.methods.calculateDiscount = function(percentage) {
  if (percentage < 0 || percentage > 100) {
    throw new Error('Discount percentage must be between 0 and 100');
  }
  
  this.metadata.discountPercentage = percentage;
  return this.effectivePrice;
};

module.exports = mongoose.model('CreditPackage', CreditPackageSchema);