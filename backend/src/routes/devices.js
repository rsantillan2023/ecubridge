const express = require('express');
const { authenticateToken, requireAdmin, requirePermission, checkDeviceOwnership } = require('../middleware/auth');
const { validateDevice, validateDeviceUpdate, validateDeviceId, validateDeviceQuery } = require('../middleware/validation');
const { asyncHandler, NotFoundError } = require('../middleware/errorHandler');

const router = express.Router();

// Import models
const Device = require('../models/Device');
const Operation = require('../models/Operation');
const CreditTransaction = require('../models/CreditTransaction');

// GET /api/devices - List all devices (public for development)
router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, sort, order, status, factorySite, dateFrom, dateTo } = req.query;
  
  // Build filter
  const filter = {};
  if (status) filter.status = status;
  if (factorySite) filter.factorySite = factorySite;
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  // Build sort
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortObj = { [sort]: sortOrder };

  // Execute query - get all devices for admin panel
  const devices = await Device.find(filter)
    .sort(sortObj)
    .select('-provisionToken');

  res.json(devices);
}));

// GET /api/devices/:deviceId - Get specific device (public for development)
router.get('/:deviceId', validateDeviceId, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  
  const device = await Device.findByDeviceId(deviceId);
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  // Get recent operations
  const recentOperations = await Operation.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('operationId status progress createdAt');

  // Get recent credit transactions
  const recentTransactions = await CreditTransaction.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('type creditsDelta balanceAfter reason createdAt');

  res.json({
    device: {
      deviceId: device.deviceId,
      serialNumber: device.serialNumber,
      productionDate: device.productionDate,
      factorySite: device.factorySite,
      manufacturerEmail: device.manufacturerEmail,
      status: device.status,
      credits: device.credits,
      reservedCredits: device.reservedCredits,
      availableCredits: device.credits - device.reservedCredits,
      assignedAt: device.assignedAt,
      lastPaymentRef: device.lastPaymentRef,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt
    },
    recentOperations,
    recentTransactions
  });
}));

// POST /api/devices - Create new device (admin only)
router.post('/', validateDevice, asyncHandler(async (req, res) => {
  console.log('📥 Datos recibidos para crear dispositivo:', JSON.stringify(req.body, null, 2));
  console.log('📥 ProvisionToken recibido:', req.body.provisionToken);
  
  // Generar provisionToken si no se proporciona
  if (!req.body.provisionToken) {
    req.body.provisionToken = `token_${req.body.deviceId}_${Date.now()}`;
    console.log('🔑 ProvisionToken generado automáticamente:', req.body.provisionToken);
  }
  
  const device = new Device(req.body);
  await device.save();

  res.status(201).json({
    message: 'Device created successfully',
    device: {
      deviceId: device.deviceId,
      serialNumber: device.serialNumber,
      status: device.status,
      credits: device.credits,
      createdAt: device.createdAt
    }
  });
}));

// PUT /api/devices/:deviceId - Update device
router.put('/:deviceId', validateDeviceId, validateDeviceUpdate, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  
  console.log('📥 Datos recibidos para actualizar dispositivo:', JSON.stringify(req.body, null, 2));
  console.log('📥 ProvisionToken recibido:', req.body.provisionToken);
  
  // Verificar que el dispositivo existe
  const existingDevice = await Device.findOne({ deviceId });
  if (!existingDevice) {
    return res.status(404).json({
      error: 'DEVICE_NOT_FOUND',
      message: 'Device not found'
    });
  }
  
  // Remover campos que no se pueden modificar
  delete req.body.deviceId;
  delete req.body.serialNumber;
  console.log('🔒 Campos deviceId y serialNumber removidos - no se pueden modificar');
  
  // Generar provisionToken si no se proporciona en la actualización
  if (!req.body.provisionToken) {
    req.body.provisionToken = `token_${deviceId}_${Date.now()}`;
    console.log('🔑 ProvisionToken generado automáticamente para actualización:', req.body.provisionToken);
  }
  
  const device = await Device.findOneAndUpdate(
    { deviceId },
    { ...req.body, updatedAt: new Date() },
    { new: true, runValidators: false } // Deshabilitar validadores de Mongoose para evitar conflictos de unicidad
  );

  if (!device) {
    throw new NotFoundError('Device not found');
  }

  res.json({
    message: 'Device updated successfully',
    device: {
      deviceId: device.deviceId,
      status: device.status,
      credits: device.credits,
      reservedCredits: device.reservedCredits,
      updatedAt: device.updatedAt
    }
  });
}));

// DELETE /api/devices/:deviceId - Delete device (public for development)
router.delete('/:deviceId', validateDeviceId, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  
  const device = await Device.findOneAndDelete({ deviceId });
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  res.json({
    message: 'Device deleted successfully',
    deviceId: device.deviceId
  });
}));

// POST /api/devices/discover - Discover devices on network
router.post('/discover', asyncHandler(async (req, res) => {
  const { networkRange } = req.body;
  
  // Simulate device discovery
  // In a real implementation, this would scan the network
  const discoveredDevices = await Device.find({
    status: 'available'
  }).select('deviceId serialNumber status credits');

  res.json({
    message: 'Device discovery completed',
    devices: discoveredDevices,
    total: discoveredDevices.length
  });
}));

// POST /api/devices/:deviceId/handshake - Device handshake
router.post('/:deviceId/handshake', validateDeviceId, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { provisionToken } = req.body;

  if (!provisionToken) {
    return res.status(400).json({
      error: 'PROVISION_TOKEN_REQUIRED',
      message: 'Provision token is required'
    });
  }

  const device = await Device.findOne({ deviceId }).select('+provisionToken');
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  if (device.provisionToken !== provisionToken) {
    return res.status(401).json({
      error: 'INVALID_PROVISION_TOKEN',
      message: 'Invalid provision token'
    });
  }

  // Generate device token
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({
    deviceId: device.deviceId,
    role: 'device'
  }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });

  res.json({
    message: 'Handshake successful',
    device: {
      deviceId: device.deviceId,
      status: device.status,
      credits: device.credits,
      availableCredits: device.credits - device.reservedCredits
    },
    token,
    expiresIn: '7d'
  });
}));

// GET /api/devices/:deviceId/status - Get device status
router.get('/:deviceId/status', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  
  const device = await Device.findByDeviceId(deviceId);
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  // Get current operation if any
  const currentOperation = await Operation.findOne({
    deviceId,
    status: { $in: ['pending', 'in_progress'] }
  }).select('operationId status progress message createdAt');

  res.json({
    deviceId: device.deviceId,
    status: device.status,
    credits: device.credits,
    reservedCredits: device.reservedCredits,
    availableCredits: device.credits - device.reservedCredits,
    assignedAt: device.assignedAt,
    lastPaymentRef: device.lastPaymentRef,
    currentOperation,
    lastSeen: device.updatedAt
  });
}));

// GET /api/devices/:deviceId/operations - Get device operations
router.get('/:deviceId/operations', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  
  const operations = await Operation.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-logs');

  const total = await Operation.countDocuments({ deviceId });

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

// GET /api/devices/:deviceId/transactions - Get device credit transactions
router.get('/:deviceId/transactions', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  
  const transactions = await CreditTransaction.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await CreditTransaction.countDocuments({ deviceId });

  res.json({
    transactions,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
}));

// POST /api/devices/:deviceId/reserve-credits - Reserve credits for operation
router.post('/:deviceId/reserve-credits', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { credits } = req.body;

  if (!credits || credits <= 0) {
    return res.status(400).json({
      error: 'INVALID_CREDITS',
      message: 'Valid credits amount is required'
    });
  }

  const device = await Device.findByDeviceId(deviceId);
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  const availableCredits = device.credits - device.reservedCredits;
  if (availableCredits < credits) {
    return res.status(402).json({
      error: 'INSUFFICIENT_CREDITS',
      message: 'Insufficient credits available',
      availableCredits,
      requestedCredits: credits
    });
  }

  // Reserve credits
  device.reservedCredits += credits;
  await device.save();

  res.json({
    message: 'Credits reserved successfully',
    deviceId: device.deviceId,
    reservedCredits: device.reservedCredits,
    availableCredits: device.credits - device.reservedCredits
  });
}));

// POST /api/devices/:deviceId/release-credits - Release reserved credits
router.post('/:deviceId/release-credits', authenticateToken, validateDeviceId, checkDeviceOwnership, asyncHandler(async (req, res) => {
  const { deviceId } = req.params;
  const { credits } = req.body;

  if (!credits || credits <= 0) {
    return res.status(400).json({
      error: 'INVALID_CREDITS',
      message: 'Valid credits amount is required'
    });
  }

  const device = await Device.findByDeviceId(deviceId);
  if (!device) {
    throw new NotFoundError('Device not found');
  }

  if (device.reservedCredits < credits) {
    return res.status(400).json({
      error: 'INSUFFICIENT_RESERVED_CREDITS',
      message: 'Not enough reserved credits to release',
      reservedCredits: device.reservedCredits,
      requestedRelease: credits
    });
  }

  // Release credits
  device.reservedCredits -= credits;
  await device.save();

  res.json({
    message: 'Credits released successfully',
    deviceId: device.deviceId,
    reservedCredits: device.reservedCredits,
    availableCredits: device.credits - device.reservedCredits
  });
}));

// POST /api/devices/import - Import devices from Excel (public for development)
router.post('/import', asyncHandler(async (req, res) => {
  const { devices } = req.body;
  
  console.log(`📥 Importando ${devices.length} dispositivos...`);
  console.log('📊 Datos recibidos:', JSON.stringify(devices, null, 2));
  
  if (!devices || !Array.isArray(devices) || devices.length === 0) {
    console.log('❌ Error: No se proporcionaron dispositivos para importar');
    return res.status(400).json({
      error: 'INVALID_DATA',
      message: 'No se proporcionaron dispositivos para importar'
    });
  }
  
  const results = {
    success: true,
    total: devices.length,
    imported: 0,
    failed: 0,
    errors: []
  };
  
  // Validar todos los dispositivos primero
  const validationErrors = [];
  
  for (let i = 0; i < devices.length; i++) {
    const device = devices[i];
    const rowNumber = i + 2; // +2 porque Excel empieza en fila 1 y la primera es header
    
    // Mapear nombres de columnas en español a inglés
    const deviceId = device.deviceId || device['ID Dispositivo'] || device['Device ID'];
    const serialNumber = device.serialNumber || device['Número de Serie'] || device['Serial Number'];
    const status = device.status || device['Estado'] || device['Status'];
    const credits = device.credits || device['Créditos'] || device['Credits'];
    const availableCredits = device.availableCredits || device['Créditos Disponibles'] || device['Available Credits'];
    const model = device.model || device['Modelo'] || device['Model'];
    const manufacturer = device.manufacturer || device['Fabricante'] || device['Manufacturer'];
    const firmwareVersion = device.firmwareVersion || device['Versión Firmware'] || device['Firmware Version'];
    const lastMaintenance = device.lastMaintenance || device['Último Mantenimiento'] || device['Last Maintenance'];
    const notes = device.notes || device['Notas'] || device['Notes'];
    
    // Validar campos requeridos
    if (!deviceId || !serialNumber) {
      console.log(`❌ Fila ${rowNumber}: Campos requeridos faltantes`, {
        deviceId: deviceId,
        serialNumber: serialNumber,
        originalDevice: device
      });
      validationErrors.push({
        row: rowNumber,
        deviceId: deviceId || 'N/A',
        error: 'Campos requeridos faltantes: ID Dispositivo y Número de Serie son obligatorios'
      });
      continue;
    }
    
    // Validar que deviceId sea único
    const existingDevice = await Device.findOne({ deviceId: deviceId });
    if (existingDevice) {
      validationErrors.push({
        row: rowNumber,
        deviceId: deviceId,
        error: 'ID Dispositivo ya existe en la base de datos'
      });
      continue;
    }
    
    // Validar que serialNumber sea único
    const existingSerial = await Device.findOne({ serialNumber: serialNumber });
    if (existingSerial) {
      validationErrors.push({
        row: rowNumber,
        deviceId: deviceId,
        error: 'Número de Serie ya existe en la base de datos'
      });
      continue;
    }
    
    // Validar que deviceId no esté vacío (ya validado arriba)
    // Removida validación de patrón específico para permitir cualquier formato
    
    // Validar status (mapear valores en español a inglés)
    const statusMap = {
      'Disponible': 'available',
      'En Uso': 'en_cliente',
      'Mantenimiento': 'maintenance',
      'Retirado': 'retired'
    };
    const mappedStatus = statusMap[status] || status;
    const validStatuses = ['available', 'en_cliente', 'maintenance', 'retired'];
    if (status && !validStatuses.includes(mappedStatus)) {
      validationErrors.push({
        row: rowNumber,
        deviceId: deviceId,
        error: `Estado inválido. Debe ser uno de: ${Object.keys(statusMap).join(', ')}`
      });
      continue;
    }
    
    // Validar que credits sea un número positivo
    if (credits && (isNaN(credits) || credits < 0)) {
      validationErrors.push({
        row: rowNumber,
        deviceId: deviceId,
        error: 'Créditos debe ser un número positivo'
      });
      continue;
    }
  }
  
  // Si hay errores de validación, no importar nada (transaccional)
  if (validationErrors.length > 0) {
    results.success = false;
    results.total = devices.length;
    results.failed = devices.length;
    results.errors = validationErrors;
    
    console.log(`❌ Importación falló: ${validationErrors.length} errores de validación`);
    console.log('📋 Errores detallados:', JSON.stringify(validationErrors, null, 2));
    
    return res.status(400).json({
      success: false,
      message: `Importación falló debido a ${validationErrors.length} errores de validación`,
      ...results
    });
  }
  
  // Si no hay errores, proceder con la importación
  try {
    const devicesToCreate = devices.map(device => {
      // Mapear nombres de columnas en español a inglés (igual que en validación)
      const deviceId = device.deviceId || device['ID Dispositivo'] || device['Device ID'];
      const serialNumber = device.serialNumber || device['Número de Serie'] || device['Serial Number'];
      const status = device.status || device['Estado'] || device['Status'];
      const credits = device.credits || device['Créditos'] || device['Credits'];
      const availableCredits = device.availableCredits || device['Créditos Disponibles'] || device['Available Credits'];
      const model = device.model || device['Modelo'] || device['Model'];
      const manufacturer = device.manufacturer || device['Fabricante'] || device['Manufacturer'];
      const firmwareVersion = device.firmwareVersion || device['Versión Firmware'] || device['Firmware Version'];
      const lastMaintenance = device.lastMaintenance || device['Último Mantenimiento'] || device['Last Maintenance'];
      const notes = device.notes || device['Notas'] || device['Notes'];
      const productionDate = device.productionDate || device['Fecha de Producción'] || device['Production Date'];
      const factorySite = device.factorySite || device['Sitio de Fábrica'] || device['Factory Site'];
      const manufacturerEmail = device.manufacturerEmail || device['Email del Fabricante'] || device['Manufacturer Email'];
      
      // Mapear status en español a inglés
      const statusMap = {
        'Disponible': 'available',
        'En Uso': 'en_cliente',
        'Mantenimiento': 'maintenance',
        'Retirado': 'retired'
      };
      const mappedStatus = statusMap[status] || status || 'available';
      
      return {
        deviceId: deviceId,
        serialNumber: serialNumber,
        status: mappedStatus,
        credits: parseInt(credits) || 0,
        reservedCredits: 0,
        productionDate: productionDate ? new Date(productionDate) : new Date('2024-01-01'),
        factorySite: factorySite || 'Factory Site A',
        manufacturerEmail: manufacturerEmail || 'manufacturer@dataracing.com',
        provisionToken: `token_${deviceId}_${Date.now()}`, // Token único generado
        metadata: {
          model: model || 'Unknown',
          manufacturer: manufacturer || 'Unknown',
          firmwareVersion: firmwareVersion || '1.0.0',
          lastMaintenance: lastMaintenance || null,
          notes: notes || ''
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
    });
    
    const createdDevices = await Device.insertMany(devicesToCreate);
    
    results.imported = createdDevices.length;
    
    console.log(`✅ Importación exitosa: ${results.imported} dispositivos importados`);
    
    res.json({
      success: true,
      message: `Importación exitosa: ${results.imported} dispositivos importados`,
      ...results
    });
    
  } catch (error) {
    console.error('❌ Error durante la importación:', error);
    
    results.success = false;
    results.total = devices.length;
    results.failed = devices.length;
    results.errors = [{
      error: 'Error interno del servidor durante la importación',
      details: error.message
    }];
    
    res.status(500).json({
      success: false,
      message: 'Error interno durante la importación',
      ...results
    });
  }
}));

module.exports = router;
