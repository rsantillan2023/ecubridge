const express = require('express');
const { authenticateToken, requireAdmin, requirePermission, checkDeviceOwnership } = require('../middleware/auth');
const { validateOperation, validateOperationUpdate, validateDeviceId, validateOperationQuery } = require('../middleware/validation');
const { asyncHandler, NotFoundError, InsufficientCreditsError } = require('../middleware/errorHandler');

const router = express.Router();

// Import models
const Operation = require('../models/Operation');
const Device = require('../models/Device');
const FirmwarePackage = require('../models/FirmwarePackage');
const CreditTransaction = require('../models/CreditTransaction');

// GET /api/operations - List all operations (admin only)
router.get('/', authenticateToken, requireAdmin, requirePermission('read_operations'), validateOperationQuery, asyncHandler(async (req, res) => {
  const { page, limit, sort, order, status, deviceId, operationType, dateFrom, dateTo } = req.query;
  
  // Build filter
  const filter = {};
  if (status) filter.status = status;
  if (deviceId) filter.deviceId = deviceId;
  if (operationType) filter.operationType = operationType;
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  // Build sort
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortObj = { [sort]: sortOrder };

  // Execute query
  const operations = await Operation.find(filter)
    .sort(sortObj)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-logs');

  const total = await Operation.countDocuments(filter);

  res.json({
    operations,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
}));

// GET /api/operations/:operationId - Get specific operation
router.get('/:operationId', authenticateToken, asyncHandler(async (req, res) => {
  const { operationId } = req.params;
  
  const operation = await Operation.findByOperationId(operationId);
  if (!operation) {
    throw new NotFoundError('Operation not found');
  }

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin') {
    if (req.user.deviceId !== operation.deviceId) {
      return res.status(403).json({
        error: 'OPERATION_ACCESS_DENIED',
        message: 'Access denied to this operation'
      });
    }
  }

  res.json({
    operation: {
      operationId: operation.operationId,
      deviceId: operation.deviceId,
      firmwarePackageId: operation.firmwarePackageId,
      operationType: operation.operationType,
      targetECU: operation.targetECU,
      status: operation.status,
      progress: operation.progress,
      message: operation.message,
      error: operation.error,
      backupPath: operation.backupPath,
      resultPath: operation.resultPath,
      logs: operation.logs,
      createdAt: operation.createdAt,
      updatedAt: operation.updatedAt,
      completedAt: operation.completedAt
    }
  });
}));

// POST /api/operations/start - Start new operation
router.post('/start', authenticateToken, validateOperation, asyncHandler(async (req, res) => {
  const { deviceId, firmwarePackageId, operationType, targetECU } = req.body;

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin' && req.user.deviceId !== deviceId) {
    return res.status(403).json({
      error: 'DEVICE_ACCESS_DENIED',
      message: 'Access denied to this device'
    });
  }

  // Verify device exists
  const device = await Device.findByDeviceId(deviceId);
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  // Verify firmware package exists
  const firmwarePackage = await FirmwarePackage.findOne({ 
    packageId: firmwarePackageId, 
    active: true 
  });
  if (!firmwarePackage) {
    throw new NotFoundError('Firmware package not found');
  }

  // Check if device has an active operation
  const activeOperation = await Operation.findOne({
    deviceId,
    status: { $in: ['pending', 'in_progress'] }
  });

  if (activeOperation) {
    return res.status(409).json({
      error: 'OPERATION_IN_PROGRESS',
      message: 'Device has an operation in progress',
      activeOperation: {
        operationId: activeOperation.operationId,
        status: activeOperation.status,
        progress: activeOperation.progress
      }
    });
  }

  // Check if device has enough credits
  const requiredCredits = firmwarePackage.price;
  const availableCredits = device.credits - device.reservedCredits;

  if (availableCredits < requiredCredits) {
    throw new InsufficientCreditsError(`Insufficient credits. Required: ${requiredCredits}, Available: ${availableCredits}`);
  }

  // Reserve credits
  device.reservedCredits += requiredCredits;
  await device.save();

  // Create operation
  const operation = new Operation({
    deviceId,
    firmwarePackageId,
    operationType,
    targetECU,
    status: 'pending',
    progress: 0,
    message: 'Operation queued',
    logs: [`Operation started at ${new Date().toISOString()}`]
  });

  await operation.save();

  // Emit WebSocket event
  const io = req.app.get('io');
  io.to(`device-${deviceId}`).emit('operation-started', {
    operationId: operation.operationId,
    status: operation.status,
    progress: operation.progress,
    message: operation.message
  });

  res.status(201).json({
    message: 'Operation started successfully',
    operation: {
      operationId: operation.operationId,
      deviceId: operation.deviceId,
      firmwarePackageId: operation.firmwarePackageId,
      operationType: operation.operationType,
      targetECU: operation.targetECU,
      status: operation.status,
      progress: operation.progress,
      message: operation.message,
      createdAt: operation.createdAt
    }
  });
}));

// PUT /api/operations/:operationId - Update operation status
router.put('/:operationId', authenticateToken, validateOperationUpdate, asyncHandler(async (req, res) => {
  const { operationId } = req.params;
  const { status, progress, message, error } = req.body;

  const operation = await Operation.findByOperationId(operationId);
  if (!operation) {
    throw new NotFoundError('Operation not found');
  }

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin' && req.user.deviceId !== operation.deviceId) {
    return res.status(403).json({
      error: 'OPERATION_ACCESS_DENIED',
      message: 'Access denied to this operation'
    });
  }

  // Update operation
  const updateData = { updatedAt: new Date() };
  if (status) updateData.status = status;
  if (progress !== undefined) updateData.progress = progress;
  if (message) updateData.message = message;
  if (error) updateData.error = error;

  // Set completion time if status is completed or failed
  if (status === 'completed' || status === 'failed') {
    updateData.completedAt = new Date();
  }

  const updatedOperation = await Operation.findOneAndUpdate(
    { operationId },
    updateData,
    { new: true }
  );

  // Handle operation completion
  if (status === 'completed') {
    // Commit reserved credits
    const device = await Device.findByDeviceId(operation.deviceId);
    if (device) {
      const firmwarePackage = await FirmwarePackage.findOne({ 
        packageId: operation.firmwarePackageId 
      });
      
      if (firmwarePackage) {
        // Commit credits
        device.reservedCredits -= firmwarePackage.price;
        device.credits -= firmwarePackage.price;
        await device.save();

        // Create credit transaction
        const transaction = new CreditTransaction({
          transactionId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          deviceId: operation.deviceId,
          type: 'charge',
          creditsDelta: -firmwarePackage.price,
          balanceBefore: device.credits + firmwarePackage.price,
          balanceAfter: device.credits,
          reason: `Operation ${operationId} - ${firmwarePackage.name}`,
          metadata: {
            operationId: operation.operationId,
            firmwarePackageId: firmwarePackage.packageId
          }
        });
        await transaction.save();
      }
    }
  } else if (status === 'failed' || status === 'cancelled') {
    // Release reserved credits
    const device = await Device.findByDeviceId(operation.deviceId);
    if (device) {
      const firmwarePackage = await FirmwarePackage.findOne({ 
        packageId: operation.firmwarePackageId 
      });
      
      if (firmwarePackage) {
        device.reservedCredits -= firmwarePackage.price;
        await device.save();
      }
    }
  }

  // Emit WebSocket event
  const io = req.app.get('io');
  io.to(`device-${operation.deviceId}`).emit('operation-update', {
    operationId: operation.operationId,
    status: updatedOperation.status,
    progress: updatedOperation.progress,
    message: updatedOperation.message,
    error: updatedOperation.error,
    timestamp: new Date().toISOString()
  });

  res.json({
    message: 'Operation updated successfully',
    operation: {
      operationId: updatedOperation.operationId,
      status: updatedOperation.status,
      progress: updatedOperation.progress,
      message: updatedOperation.message,
      error: updatedOperation.error,
      updatedAt: updatedOperation.updatedAt,
      completedAt: updatedOperation.completedAt
    }
  });
}));

// POST /api/operations/:operationId/cancel - Cancel operation
router.post('/:operationId/cancel', authenticateToken, asyncHandler(async (req, res) => {
  const { operationId } = req.params;

  const operation = await Operation.findByOperationId(operationId);
  if (!operation) {
    throw new NotFoundError('Operation not found');
  }

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin' && req.user.deviceId !== operation.deviceId) {
    return res.status(403).json({
      error: 'OPERATION_ACCESS_DENIED',
      message: 'Access denied to this operation'
    });
  }

  // Check if operation can be cancelled
  if (!['pending', 'in_progress'].includes(operation.status)) {
    return res.status(400).json({
      error: 'OPERATION_NOT_CANCELLABLE',
      message: 'Operation cannot be cancelled in current status',
      currentStatus: operation.status
    });
  }

  // Cancel operation
  const updatedOperation = await Operation.findOneAndUpdate(
    { operationId },
    {
      status: 'cancelled',
      message: 'Operation cancelled by user',
      completedAt: new Date(),
      updatedAt: new Date()
    },
    { new: true }
  );

  // Release reserved credits
  const device = await Device.findByDeviceId(operation.deviceId);
  if (device) {
    const firmwarePackage = await FirmwarePackage.findOne({ 
      packageId: operation.firmwarePackageId 
    });
    
    if (firmwarePackage) {
      device.reservedCredits -= firmwarePackage.price;
      await device.save();
    }
  }

  // Emit WebSocket event
  const io = req.app.get('io');
  io.to(`device-${operation.deviceId}`).emit('operation-cancelled', {
    operationId: operation.operationId,
    status: 'cancelled',
    message: 'Operation cancelled by user',
    timestamp: new Date().toISOString()
  });

  res.json({
    message: 'Operation cancelled successfully',
    operation: {
      operationId: updatedOperation.operationId,
      status: updatedOperation.status,
      message: updatedOperation.message,
      completedAt: updatedOperation.completedAt
    }
  });
}));

// GET /api/operations/device/:deviceId - Get device operations
router.get('/device/:deviceId', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { page = 1, limit = 10, status } = req.query;
  
  // Build filter
  const filter = { deviceId };
  if (status) filter.status = status;

  const operations = await Operation.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-logs');

  const total = await Operation.countDocuments(filter);

  res.json({
    operations,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
}));

// GET /api/operations/:operationId/logs - Get operation logs
router.get('/:operationId/logs', authenticateToken, asyncHandler(async (req, res) => {
  const { operationId } = req.params;
  const { page = 1, limit = 50 } = req.query;
  
  const operation = await Operation.findByOperationId(operationId);
  if (!operation) {
    throw new NotFoundError('Operation not found');
  }

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin' && req.user.deviceId !== operation.deviceId) {
    return res.status(403).json({
      error: 'OPERATION_ACCESS_DENIED',
      message: 'Access denied to this operation'
    });
  }

  const logs = operation.logs || [];
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedLogs = logs.slice(startIndex, endIndex);

  res.json({
    operationId: operation.operationId,
    logs: paginatedLogs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: logs.length,
      pages: Math.ceil(logs.length / limit)
    }
  });
}));

// POST /api/operations/:operationId/logs - Add log entry
router.post('/:operationId/logs', authenticateToken, asyncHandler(async (req, res) => {
  const { operationId } = req.params;
  const { message, level = 'info' } = req.body;

  if (!message) {
    return res.status(400).json({
      error: 'LOG_MESSAGE_REQUIRED',
      message: 'Log message is required'
    });
  }

  const operation = await Operation.findByOperationId(operationId);
  if (!operation) {
    throw new NotFoundError('Operation not found');
  }

  // Check device ownership for non-admin users
  if (req.user.role !== 'admin' && req.user.deviceId !== operation.deviceId) {
    return res.status(403).json({
      error: 'OPERATION_ACCESS_DENIED',
      message: 'Access denied to this operation'
    });
  }

  // Add log entry
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message
  };

  operation.logs.push(logEntry);
  await operation.save();

  // Emit WebSocket event
  const io = req.app.get('io');
  io.to(`device-${operation.deviceId}`).emit('operation-log', {
    operationId: operation.operationId,
    log: logEntry
  });

  res.json({
    message: 'Log entry added successfully',
    log: logEntry
  });
}));

module.exports = router;
