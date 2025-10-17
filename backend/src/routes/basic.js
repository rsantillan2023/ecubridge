const express = require('express');
const router = express.Router();

// Basic health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ECUBridge API is running',
    timestamp: new Date().toISOString()
  });
});

// Basic info endpoint
router.get('/info', (req, res) => {
  res.json({
    name: 'ECUBridge API',
    version: '1.0.0',
    description: 'ECU Bridge Management System API',
    endpoints: {
      devices: '/api/devices',
      catalog: '/api/catalog',
      payments: '/api/payments',
      operations: '/api/operations',
      credits: '/api/credits',
      files: '/api/files',
      admin: '/api/admin',
      auth: '/admin'
    }
  });
});

module.exports = router;
