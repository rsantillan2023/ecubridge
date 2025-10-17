const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Device = require('../models/Device');

// Middleware to authenticate JWT tokens
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    console.log('🔍 Auth Header:', authHeader);
    console.log('🔑 Token extraído:', token ? 'Sí' : 'No');

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({ 
        error: 'ACCESS_TOKEN_REQUIRED',
        message: 'Access token is required' 
      });
    }

    // Verify JWT token
    const jwtSecret = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_12345';
    const decoded = jwt.verify(token, jwtSecret);
    
    // Check if it's an admin token
    if (decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.userId).select('+password');
      
      if (!admin || !admin.isActive) {
        return res.status(401).json({ 
          error: 'INVALID_TOKEN',
          message: 'Invalid or expired token' 
        });
      }

      req.user = {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions
      };
    }
    // Check if it's a device token
    else if (decoded.role === 'device') {
      const device = await Device.findOne({ deviceId: decoded.deviceId });
      
      if (!device) {
        return res.status(401).json({ 
          error: 'INVALID_DEVICE_TOKEN',
          message: 'Invalid device token' 
        });
      }

      req.user = {
        id: device._id,
        deviceId: device.deviceId,
        role: 'device'
      };
    }
    // Check if it's a client token
    else if (decoded.role === 'client') {
      req.user = {
        deviceId: decoded.deviceId,
        role: 'client'
      };
    }
    else {
      return res.status(401).json({ 
        error: 'INVALID_TOKEN_TYPE',
        message: 'Invalid token type' 
      });
    }

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'INVALID_TOKEN',
        message: 'Invalid token' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'TOKEN_EXPIRED',
        message: 'Token has expired' 
      });
    }
    
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      error: 'AUTH_ERROR',
      message: 'Authentication error' 
    });
  }
};

// Middleware to require admin role
const requireAdmin = (req, res, next) => {
  console.log('👤 Usuario en req.user:', req.user);
  console.log('🔐 Rol del usuario:', req.user?.role);
  
  if (req.user && req.user.role === 'admin') {
    console.log('✅ Acceso admin autorizado');
    next();
  } else {
    console.log('❌ Acceso admin denegado');
    res.status(403).json({ 
      error: 'ADMIN_REQUIRED',
      message: 'Admin access required' 
    });
  }
};

// Middleware to require specific permission
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (req.user && req.user.role === 'admin' && req.user.permissions.includes(permission)) {
      next();
    } else {
      res.status(403).json({ 
        error: 'INSUFFICIENT_PERMISSIONS',
        message: `Permission '${permission}' required` 
      });
    }
  };
};

// Middleware to require device access
const requireDevice = (req, res, next) => {
  if (req.user && (req.user.role === 'device' || req.user.role === 'client')) {
    next();
  } else {
    res.status(403).json({ 
      error: 'DEVICE_ACCESS_REQUIRED',
      message: 'Device access required' 
    });
  }
};

// Middleware to check device ownership
const checkDeviceOwnership = async (req, res, next) => {
  try {
    const { deviceId } = req.params;
    
    // Admin can access any device
    if (req.user.role === 'admin') {
      return next();
    }
    
    // Device/client can only access their own device
    if (req.user.deviceId === deviceId) {
      return next();
    }
    
    res.status(403).json({ 
      error: 'DEVICE_ACCESS_DENIED',
      message: 'Access denied to this device' 
    });
  } catch (error) {
    console.error('Device ownership check error:', error);
    res.status(500).json({ 
      error: 'OWNERSHIP_CHECK_ERROR',
      message: 'Error checking device ownership' 
    });
  }
};

// Middleware to authenticate admin login
const authenticateAdmin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        error: 'CREDENTIALS_REQUIRED',
        message: 'Username and password are required' 
      });
    }

    // Find admin by username or email
    const admin = await Admin.findByUsernameOrEmail(username);
    
    if (!admin) {
      return res.status(401).json({ 
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password' 
      });
    }

    // Check if account is locked
    if (admin.isAccountLocked()) {
      return res.status(423).json({ 
        error: 'ACCOUNT_LOCKED',
        message: 'Account is temporarily locked due to too many failed login attempts' 
      });
    }

    // Check password
    const isPasswordValid = await admin.comparePassword(password);
    
    if (!isPasswordValid) {
      // Increment login attempts
      await admin.incLoginAttempts();
      
      return res.status(401).json({ 
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password' 
      });
    }

    // Reset login attempts on successful login
    await admin.resetLoginAttempts();

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_12345';
    const token = jwt.sign({
      userId: admin._id,
      username: admin.username,
      role: 'admin',
      permissions: admin.permissions
    }, jwtSecret, {
      expiresIn: '24h'
    });

    req.admin = admin;
    req.token = token;
    next();
  } catch (error) {
    console.error('Admin authentication error:', error);
    res.status(500).json({ 
      error: 'AUTH_ERROR',
      message: 'Authentication error' 
    });
  }
};

// Middleware to authenticate device
const authenticateDevice = async (req, res, next) => {
  try {
    const { deviceId, provisionToken } = req.body;

    if (!deviceId || !provisionToken) {
      return res.status(400).json({ 
        error: 'DEVICE_CREDENTIALS_REQUIRED',
        message: 'Device ID and provision token are required' 
      });
    }

    // Find device
    const device = await Device.findOne({ deviceId }).select('+provisionToken');
    
    if (!device) {
      return res.status(401).json({ 
        error: 'INVALID_DEVICE',
        message: 'Invalid device ID' 
      });
    }

    // Check provision token
    if (device.provisionToken !== provisionToken) {
      return res.status(401).json({ 
        error: 'INVALID_PROVISION_TOKEN',
        message: 'Invalid provision token' 
      });
    }

    // Generate device token
    const token = jwt.sign({
      deviceId: device.deviceId,
      role: 'device'
    }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    req.device = device;
    req.token = token;
    next();
  } catch (error) {
    console.error('Device authentication error:', error);
    res.status(500).json({ 
      error: 'DEVICE_AUTH_ERROR',
      message: 'Device authentication error' 
    });
  }
};

// Middleware to generate client token
const generateClientToken = async (req, res, next) => {
  try {
    const { deviceId } = req.body;

    if (!deviceId) {
      return res.status(400).json({ 
        error: 'DEVICE_ID_REQUIRED',
        message: 'Device ID is required' 
      });
    }

    // Verify device exists
    const device = await Device.findOne({ deviceId });
    
    if (!device) {
      return res.status(404).json({ 
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found' 
      });
    }

    // Generate client token
    const token = jwt.sign({
      deviceId: device.deviceId,
      role: 'client'
    }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    req.device = device;
    req.token = token;
    next();
  } catch (error) {
    console.error('Client token generation error:', error);
    res.status(500).json({ 
      error: 'TOKEN_GENERATION_ERROR',
      message: 'Error generating client token' 
    });
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requirePermission,
  requireDevice,
  checkDeviceOwnership,
  authenticateAdmin,
  authenticateDevice,
  generateClientToken
};
