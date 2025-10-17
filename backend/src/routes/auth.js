const express = require('express');
const { authenticateAdmin, authenticateDevice, generateClientToken } = require('../middleware/auth');
const { validateAdminLogin } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// POST /admin/login - Admin login
router.post('/login', validateAdminLogin, authenticateAdmin, asyncHandler(async (req, res) => {
  res.json({
    message: 'Login successful',
    token: req.token,
    user: req.admin.getPublicProfile(),
    expiresIn: '24h'
  });
}));

// POST /admin/logout - Admin logout
router.post('/logout', asyncHandler(async (req, res) => {
  // In a real implementation, you might want to blacklist the token
  // For now, we'll just return a success message
  res.json({
    message: 'Logout successful'
  });
}));

// POST /admin/refresh - Refresh admin token
router.post('/refresh', asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      error: 'TOKEN_REQUIRED',
      message: 'Token is required for refresh'
    });
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.role !== 'admin') {
      return res.status(401).json({
        error: 'INVALID_TOKEN_TYPE',
        message: 'Token is not an admin token'
      });
    }

    // Verify admin still exists and is active
    const Admin = require('../models/Admin');
    const admin = await Admin.findById(decoded.userId);
    
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        error: 'ADMIN_NOT_FOUND',
        message: 'Admin user not found or inactive'
      });
    }

    // Generate new token
    const newToken = jwt.sign({
      userId: admin._id,
      username: admin.username,
      role: 'admin',
      permissions: admin.permissions
    }, process.env.JWT_SECRET, {
      expiresIn: '24h'
    });

    res.json({
      message: 'Token refreshed successfully',
      token: newToken,
      user: admin.getPublicProfile(),
      expiresIn: '24h'
    });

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
    
    throw error;
  }
}));

// POST /admin/change-password - Change admin password
router.post('/change-password', asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: 'PASSWORDS_REQUIRED',
      message: 'Current password and new password are required'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      error: 'PASSWORD_TOO_SHORT',
      message: 'New password must be at least 6 characters long'
    });
  }

  // This would typically require authentication middleware
  // For now, we'll return a placeholder response
  res.json({
    message: 'Password change not implemented yet'
  });
}));

// POST /admin/forgot-password - Forgot password
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'EMAIL_REQUIRED',
      message: 'Email is required'
    });
  }

  // This would typically send a password reset email
  // For now, we'll return a placeholder response
  res.json({
    message: 'Password reset email sent (not implemented yet)'
  });
}));

// POST /admin/reset-password - Reset password
router.post('/reset-password', asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({
      error: 'TOKEN_AND_PASSWORD_REQUIRED',
      message: 'Reset token and new password are required'
    });
  }

  // This would typically validate the reset token and update the password
  // For now, we'll return a placeholder response
  res.json({
    message: 'Password reset not implemented yet'
  });
}));

// POST /api/auth/device - Device authentication
router.post('/device', authenticateDevice, asyncHandler(async (req, res) => {
  res.json({
    message: 'Device authentication successful',
    token: req.token,
    device: {
      deviceId: req.device.deviceId,
      status: req.device.status,
      credits: req.device.credits,
      availableCredits: req.device.credits - req.device.reservedCredits
    },
    expiresIn: '7d'
  });
}));

// POST /api/auth/client - Generate client token
router.post('/client', generateClientToken, asyncHandler(async (req, res) => {
  res.json({
    message: 'Client token generated successfully',
    token: req.token,
    device: {
      deviceId: req.device.deviceId,
      status: req.device.status,
      credits: req.device.credits,
      availableCredits: req.device.credits - req.device.reservedCredits
    },
    expiresIn: '7d'
  });
}));

// GET /admin/me - Get current admin user
router.get('/me', asyncHandler(async (req, res) => {
  // This would typically use authentication middleware
  // For now, we'll return a placeholder response
  res.json({
    message: 'Get current user not implemented yet'
  });
}));

// PUT /admin/me - Update current admin user
router.put('/me', asyncHandler(async (req, res) => {
  // This would typically use authentication middleware
  // For now, we'll return a placeholder response
  res.json({
    message: 'Update current user not implemented yet'
  });
}));

module.exports = router;
