const mongoose = require('mongoose');

const FirmwarePackageSchema = new mongoose.Schema({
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
    maxlength: 1000
  },
  filePath: {
    type: String,
    required: true
  },
  sha256: {
    type: String,
    required: true,
    match: /^[a-f0-9]{64}$/
  },
  costCredits: {
    type: Number,
    required: true,
    min: 1
  },
  supportedGenerations: [{
    type: String,
    enum: ['gen1', 'gen2', 'gen3']
  }],
  supportedModels: [{
    type: String,
    maxlength: 50
  }],
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  metadata: {
    version: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true,
      min: 1
    },
    compatibility: String,
    powerGain: String,
    torqueGain: String,
    fuelSavings: String,
    emissionReduction: String,
    requiresMods: {
      type: Boolean,
      default: false
    },
    features: [String],
    changelog: [{
      version: String,
      date: Date,
      changes: [String]
    }]
  },
  statistics: {
    downloads: {
      type: Number,
      default: 0
    },
    successfulOperations: {
      type: Number,
      default: 0
    },
    failedOperations: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalRatings: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for success rate
FirmwarePackageSchema.virtual('successRate').get(function() {
  const total = this.statistics.successfulOperations + this.statistics.failedOperations;
  if (total === 0) return 0;
  return (this.statistics.successfulOperations / total) * 100;
});

// Virtual for popularity score
FirmwarePackageSchema.virtual('popularityScore').get(function() {
  return this.statistics.downloads * 0.7 + this.statistics.successfulOperations * 0.3;
});

// Virtual for is compatible
FirmwarePackageSchema.virtual('isCompatible').get(function() {
  return this.active && this.supportedGenerations.length > 0;
});

// Indexes for performance
FirmwarePackageSchema.index({ packageId: 1 });
FirmwarePackageSchema.index({ active: 1, createdAt: -1 });
FirmwarePackageSchema.index({ costCredits: 1 });
FirmwarePackageSchema.index({ supportedGenerations: 1 });
FirmwarePackageSchema.index({ supportedModels: 1 });
FirmwarePackageSchema.index({ 'statistics.downloads': -1 });
FirmwarePackageSchema.index({ 'statistics.averageRating': -1 });

// Pre-save middleware
FirmwarePackageSchema.pre('save', function(next) {
  // Validate cost credits
  if (this.costCredits <= 0) {
    return next(new Error('Cost credits must be greater than 0'));
  }
  
  // Validate supported generations
  if (this.supportedGenerations.length === 0) {
    return next(new Error('At least one supported generation is required'));
  }
  
  // Validate file size
  if (this.metadata.size <= 0) {
    return next(new Error('File size must be greater than 0'));
  }
  
  next();
});

// Static method to find by generation
FirmwarePackageSchema.statics.findByGeneration = function(generation) {
  return this.find({
    active: true,
    supportedGenerations: generation
  }).sort({ 'statistics.downloads': -1 });
};

// Static method to find by model
FirmwarePackageSchema.statics.findByModel = function(model) {
  return this.find({
    active: true,
    supportedModels: model
  }).sort({ 'statistics.downloads': -1 });
};

// Static method to find compatible
FirmwarePackageSchema.statics.findCompatible = function(generation, model) {
  const query = { active: true };
  
  if (generation) {
    query.supportedGenerations = generation;
  }
  
  if (model) {
    query.supportedModels = model;
  }
  
  return this.find(query).sort({ 'statistics.downloads': -1 });
};

// Static method to find popular
FirmwarePackageSchema.statics.findPopular = function(limit = 10) {
  return this.find({ active: true })
    .sort({ 'statistics.downloads': -1 })
    .limit(limit);
};

// Static method to find by price range
FirmwarePackageSchema.statics.findByPriceRange = function(minCredits, maxCredits) {
  return this.find({
    active: true,
    costCredits: { $gte: minCredits, $lte: maxCredits }
  }).sort({ costCredits: 1 });
};

// Static method to increment downloads
FirmwarePackageSchema.statics.incrementDownloads = function(packageId) {
  return this.findOneAndUpdate(
    { packageId },
    { $inc: { 'statistics.downloads': 1 } },
    { new: true }
  );
};

// Static method to record operation result
FirmwarePackageSchema.statics.recordOperation = function(packageId, success) {
  const update = success 
    ? { $inc: { 'statistics.successfulOperations': 1 } }
    : { $inc: { 'statistics.failedOperations': 1 } };
    
  return this.findOneAndUpdate(
    { packageId },
    update,
    { new: true }
  );
};

// Instance method to get summary
FirmwarePackageSchema.methods.getSummary = function() {
  return {
    packageId: this.packageId,
    name: this.name,
    description: this.description,
    costCredits: this.costCredits,
    supportedGenerations: this.supportedGenerations,
    supportedModels: this.supportedModels,
    version: this.metadata.version,
    size: this.metadata.size,
    downloads: this.statistics.downloads,
    successRate: this.successRate,
    averageRating: this.statistics.averageRating,
    isCompatible: this.isCompatible
  };
};

// Instance method to check compatibility
FirmwarePackageSchema.methods.isCompatibleWith = function(generation, model) {
  if (!this.active) return false;
  
  const generationMatch = !generation || this.supportedGenerations.includes(generation);
  const modelMatch = !model || this.supportedModels.includes(model);
  
  return generationMatch && modelMatch;
};

// Instance method to update rating
FirmwarePackageSchema.methods.updateRating = function(newRating) {
  if (newRating < 0 || newRating > 5) {
    throw new Error('Rating must be between 0 and 5');
  }
  
  const totalRatings = this.statistics.totalRatings;
  const currentAverage = this.statistics.averageRating;
  
  const newTotalRatings = totalRatings + 1;
  const newAverage = ((currentAverage * totalRatings) + newRating) / newTotalRatings;
  
  this.statistics.totalRatings = newTotalRatings;
  this.statistics.averageRating = Math.round(newAverage * 100) / 100;
  
  return this.save();
};

module.exports = mongoose.model('FirmwarePackage', FirmwarePackageSchema);
