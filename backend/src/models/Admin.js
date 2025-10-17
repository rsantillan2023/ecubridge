const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    index: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false // Don't include in queries by default
  },
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'operator'],
    default: 'admin',
    index: true
  },
  permissions: [{
    type: String,
    enum: [
      'read_devices', 'create_devices', 'update_devices', 'delete_devices',
      'read_payments', 'create_payments', 'update_payments', 'delete_payments',
      'read_operations', 'create_operations', 'update_operations', 'delete_operations',
      'read_catalog', 'create_catalog', 'update_catalog', 'delete_catalog',
      'read_credits', 'create_credits', 'update_credits', 'delete_credits',
      'read_users', 'create_users', 'update_users', 'delete_users',
      'read_analytics', 'read_logs', 'system_config'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    default: null
  },
  profile: {
    firstName: {
      type: String,
      trim: true,
      maxlength: 50
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 50
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
    },
    avatar: {
      type: String,
      default: null
    }
  },
  preferences: {
    language: {
      type: String,
      enum: ['es', 'en'],
      default: 'es'
    },
    timezone: {
      type: String,
      default: 'America/Argentina/Buenos_Aires'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
AdminSchema.virtual('fullName').get(function() {
  if (this.profile.firstName && this.profile.lastName) {
    return `${this.profile.firstName} ${this.profile.lastName}`;
  }
  return this.username;
});

// Virtual for is locked
AdminSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Virtual for is super admin
AdminSchema.virtual('isSuperAdmin').get(function() {
  return this.role === 'super_admin';
});

// Indexes for performance
AdminSchema.index({ username: 1 });
AdminSchema.index({ email: 1 });
AdminSchema.index({ role: 1 });
AdminSchema.index({ isActive: 1 });
AdminSchema.index({ createdAt: -1 });

// Pre-save middleware to hash password
AdminSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const hashedPassword = await bcrypt.hash(this.password, 12);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to set default permissions based on role
AdminSchema.pre('save', function(next) {
  if (this.isNew && this.permissions.length === 0) {
    switch (this.role) {
      case 'super_admin':
        this.permissions = [
          'read_devices', 'create_devices', 'update_devices', 'delete_devices',
          'read_payments', 'create_payments', 'update_payments', 'delete_payments',
          'read_operations', 'create_operations', 'update_operations', 'delete_operations',
          'read_catalog', 'create_catalog', 'update_catalog', 'delete_catalog',
          'read_credits', 'create_credits', 'update_credits', 'delete_credits',
          'read_users', 'create_users', 'update_users', 'delete_users',
          'read_analytics', 'read_logs', 'system_config'
        ];
        break;
      case 'admin':
        this.permissions = [
          'read_devices', 'update_devices',
          'read_payments', 'update_payments',
          'read_operations', 'update_operations',
          'read_catalog', 'update_catalog',
          'read_credits', 'update_credits',
          'read_users', 'update_users',
          'read_analytics', 'read_logs'
        ];
        break;
      case 'operator':
        this.permissions = [
          'read_devices', 'read_payments', 'read_operations',
          'read_catalog', 'read_credits', 'read_analytics'
        ];
        break;
    }
  }
  next();
});

// Instance method to check password
AdminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to check if account is locked
AdminSchema.methods.isAccountLocked = function() {
  return this.isLocked;
};

// Instance method to increment login attempts
AdminSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
  }
  
  return this.updateOne(updates);
};

// Instance method to reset login attempts
AdminSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
    $set: { lastLogin: new Date() }
  });
};

// Instance method to check permission
AdminSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission) || this.isSuperAdmin;
};

// Instance method to get public profile
AdminSchema.methods.getPublicProfile = function() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
    fullName: this.fullName,
    profile: this.profile,
    preferences: this.preferences,
    isActive: this.isActive,
    lastLogin: this.lastLogin,
    createdAt: this.createdAt
  };
};

// Static method to find by username or email
AdminSchema.statics.findByUsernameOrEmail = function(identifier) {
  return this.findOne({
    $or: [
      { username: identifier },
      { email: identifier }
    ],
    isActive: true
  }).select('+password');
};

// Static method to find active admins
AdminSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ createdAt: -1 });
};

// Static method to find by role
AdminSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true }).sort({ createdAt: -1 });
};

// Static method to create super admin
AdminSchema.statics.createSuperAdmin = async function(data) {
  const superAdmin = new this({
    ...data,
    role: 'super_admin'
  });
  
  return await superAdmin.save();
};

module.exports = mongoose.model('Admin', AdminSchema);
