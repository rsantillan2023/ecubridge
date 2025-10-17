const express = require('express');
const { authenticateToken, requireAdmin, requirePermission } = require('../middleware/auth');
const { validateAdmin, validateAdminUpdate, validateDeviceQuery, validatePaymentQuery, validateOperationQuery } = require('../middleware/validation');
const { asyncHandler, NotFoundError } = require('../middleware/errorHandler');

const router = express.Router();

// Import models
const Admin = require('../models/Admin');
const Device = require('../models/Device');
const Payment = require('../models/Payment');
const Operation = require('../models/Operation');
const CreditTransaction = require('../models/CreditTransaction');
const CreditPackage = require('../models/CreditPackage');
const FirmwarePackage = require('../models/FirmwarePackage');

// GET /api/admin/dashboard - Get admin dashboard data
router.get('/dashboard', authenticateToken, requireAdmin, requirePermission('read_analytics'), asyncHandler(async (req, res) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  // Get device statistics
  const deviceStats = await Device.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
        enCliente: { $sum: { $cond: [{ $eq: ['$status', 'en_cliente'] }, 1, 0] } },
        maintenance: { $sum: { $cond: [{ $eq: ['$status', 'maintenance'] }, 1, 0] } },
        totalCredits: { $sum: '$credits' },
        totalReservedCredits: { $sum: '$reservedCredits' }
      }
    }
  ]);

  // Get payment statistics
  const paymentStats = await Payment.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        confirmed: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        totalAmount: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, '$price', 0] } }
      }
    }
  ]);

  // Get operation statistics
  const operationStats = await Operation.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $in: ['$status', ['pending', 'in_progress']] }, 1, 0] } }
      }
    }
  ]);

  // Get recent activity
  const recentPayments = await Payment.find({ status: 'confirmed' })
    .sort({ confirmedAt: -1 })
    .limit(5)
    .select('deviceId price currency confirmedAt');

  const recentOperations = await Operation.find({ status: 'completed' })
    .sort({ completedAt: -1 })
    .limit(5)
    .select('deviceId operationType status completedAt');

  // Get daily stats for the last 30 days
  const dailyStats = await Payment.aggregate([
    {
      $match: {
        status: 'confirmed',
        confirmedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$confirmedAt' },
          month: { $month: '$confirmedAt' },
          day: { $dayOfMonth: '$confirmedAt' }
        },
        count: { $sum: 1 },
        amount: { $sum: '$price' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  res.json({
    dashboard: {
      devices: deviceStats[0] || {
        total: 0,
        available: 0,
        enCliente: 0,
        maintenance: 0,
        totalCredits: 0,
        totalReservedCredits: 0
      },
      payments: paymentStats[0] || {
        total: 0,
        confirmed: 0,
        pending: 0,
        failed: 0,
        totalAmount: 0
      },
      operations: operationStats[0] || {
        total: 0,
        completed: 0,
        failed: 0,
        inProgress: 0
      }
    },
    recentActivity: {
      payments: recentPayments,
      operations: recentOperations
    },
    dailyStats
  });
}));

// GET /api/admin/devices - Get all devices with admin filters
router.get('/devices', authenticateToken, requireAdmin, requirePermission('read_devices'), validateDeviceQuery, asyncHandler(async (req, res) => {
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

  // Execute query
  const devices = await Device.find(filter)
    .sort(sortObj)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-provisionToken');

  const total = await Device.countDocuments(filter);

  res.json({
    devices,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
}));

// GET /api/admin/payments - Get all payments (public for development)
router.get('/payments', asyncHandler(async (req, res) => {
  const { page, limit, sort, order, status, deviceId, dateFrom, dateTo } = req.query;
  
  // Build filter
  const filter = {};
  if (status) filter.status = status;
  if (deviceId) filter.deviceId = deviceId;
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  // Build sort
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortObj = { [sort]: sortOrder };

  // Execute query - get all payments for admin panel
  const payments = await Payment.find(filter)
    .sort(sortObj)
    .select('-webhookData -idempotencyKey');

  res.json(payments);
}));

// GET /api/admin/operations - Get all operations (public for development)
router.get('/operations', asyncHandler(async (req, res) => {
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

  // Execute query - get all operations for admin panel
  const operations = await Operation.find(filter)
    .sort(sortObj)
    .select('-logs');

  res.json(operations);
}));

// GET /api/admin/analytics - Get detailed analytics
router.get('/analytics', authenticateToken, requireAdmin, requirePermission('read_analytics'), asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;
  
  // Calculate date range based on period
  let dateFrom;
  switch (period) {
    case '7d':
      dateFrom = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      dateFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      dateFrom = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      break;
    case '1y':
      dateFrom = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      dateFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }

  // Revenue analytics
  const revenueAnalytics = await Payment.aggregate([
    {
      $match: {
        status: 'confirmed',
        confirmedAt: { $gte: dateFrom }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$confirmedAt' },
          month: { $month: '$confirmedAt' },
          day: { $dayOfMonth: '$confirmedAt' }
        },
        revenue: { $sum: '$price' },
        transactions: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  // Device analytics
  const deviceAnalytics = await Device.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalCredits: { $sum: '$credits' },
        avgCredits: { $avg: '$credits' }
      }
    }
  ]);

  // Operation analytics
  const operationAnalytics = await Operation.aggregate([
    {
      $match: {
        createdAt: { $gte: dateFrom }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Top performing packages
  const topPackages = await Payment.aggregate([
    {
      $match: {
        status: 'confirmed',
        confirmedAt: { $gte: dateFrom }
      }
    },
    {
      $group: {
        _id: '$packageId',
        sales: { $sum: 1 },
        revenue: { $sum: '$price' }
      }
    },
    { $sort: { sales: -1 } },
    { $limit: 10 }
  ]);

  res.json({
    period,
    dateFrom,
    revenueAnalytics,
    deviceAnalytics,
    operationAnalytics,
    topPackages
  });
}));

// GET /api/admin/credit-transactions - Get all credit transactions (public for development)
router.get('/credit-transactions', asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, deviceId, type, dateFrom, dateTo } = req.query;
  
  // Build filter
  const filter = {};
  if (deviceId) filter.deviceId = deviceId;
  if (type) filter.type = type;
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  const transactions = await CreditTransaction.find(filter)
    .sort({ createdAt: -1 });

  res.json(transactions);
}));

// GET /api/admin/users - Get all admin users (public for development)
router.get('/users', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, isActive } = req.query;
  
  // Build filter
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const users = await Admin.find(filter)
    .sort({ createdAt: -1 })
    .select('-password');

  res.json(users.map(user => user.getPublicProfile()));
}));

// POST /api/admin/users - Create new admin user
router.post('/users', validateAdmin, asyncHandler(async (req, res) => {
  const admin = new Admin(req.body);
  await admin.save();

  res.status(201).json({
    message: 'Admin user created successfully',
    user: admin.getPublicProfile()
  });
}));

// PUT /api/admin/users/:userId - Update admin user
router.put('/users/:userId', validateAdminUpdate, asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  const admin = await Admin.findByIdAndUpdate(
    userId,
    { ...req.body, updatedAt: new Date() },
    { new: true, runValidators: true }
  ).select('-password');

  if (!admin) {
    throw new NotFoundError('Admin user not found');
  }

  res.json({
    message: 'Admin user updated successfully',
    user: admin.getPublicProfile()
  });
}));

// DELETE /api/admin/credit-packages/:packageId - Delete credit package (public for development)
router.delete('/credit-packages/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await CreditPackage.findOneAndDelete({ packageId });
  if (!package) {
    throw new NotFoundError('Credit package not found');
  }
  
  res.json({ message: 'Credit package deleted successfully' });
}));

// DELETE /api/admin/firmware-packages/:packageId - Delete firmware package (public for development)
router.delete('/firmware-packages/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await FirmwarePackage.findOneAndDelete({ packageId });
  if (!package) {
    throw new NotFoundError('Firmware package not found');
  }
  
  res.json({ message: 'Firmware package deleted successfully' });
}));

// DELETE /api/admin/users/:userId - Deactivate admin user (public for development)
router.delete('/users/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  // Skip self-deletion check for development (no authentication)

  const admin = await Admin.findByIdAndUpdate(
    userId,
    { isActive: false, updatedAt: new Date() },
    { new: true }
  ).select('-password');

  if (!admin) {
    throw new NotFoundError('Admin user not found');
  }

  res.json({
    message: 'Admin user deactivated successfully',
    userId: admin._id
  });
}));

// GET /api/admin/logs - Get system logs
router.get('/logs', authenticateToken, requireAdmin, requirePermission('read_logs'), asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, level, dateFrom, dateTo } = req.query;
  
  // This would typically come from a logging service
  // For now, we'll return a placeholder response
  res.json({
    message: 'Log retrieval not implemented yet',
    logs: [],
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: 0,
      pages: 0
    }
  });
}));

// GET /api/admin/system-info - Get system information
router.get('/system-info', authenticateToken, requireAdmin, requirePermission('system_config'), asyncHandler(async (req, res) => {
  const systemInfo = {
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    timestamp: new Date().toISOString()
  };

  res.json({
    system: systemInfo
  });
}));

// POST /api/admin/credit-packages/import - Import credit packages from Excel (public for development)
router.post('/credit-packages/import', asyncHandler(async (req, res) => {
  const { packages } = req.body;
  
  console.log(`📥 Importando ${packages.length} paquetes de crédito...`);
  console.log('📊 Datos recibidos:', JSON.stringify(packages, null, 2));
  
  if (!packages || !Array.isArray(packages) || packages.length === 0) {
    console.log('❌ Error: No se proporcionaron paquetes para importar');
    return res.status(400).json({
      error: 'INVALID_DATA',
      message: 'No se proporcionaron paquetes para importar'
    });
  }
  
  const results = {
    success: true,
    total: packages.length,
    imported: 0,
    failed: 0,
    errors: []
  };
  
  // Validar todos los paquetes primero
  const validationErrors = [];
  
  for (let i = 0; i < packages.length; i++) {
    const pkg = packages[i];
    const rowNumber = i + 2; // +2 porque Excel empieza en fila 1 y la primera es header
    
    // Mapear nombres de columnas en español a inglés
    const packageId = pkg.packageId || pkg['ID Paquete'] || pkg['Package ID'];
    const name = pkg.name || pkg['Nombre'] || pkg['Name'];
    const description = pkg.description || pkg['Descripción'] || pkg['Description'];
    const credits = pkg.credits || pkg['Créditos'] || pkg['Credits'];
    const priceRaw = pkg.price || pkg['Precio'] || pkg['Price'];
    const price = priceRaw ? parseFloat(priceRaw.toString().replace(/[^0-9.-]/g, '')) : null;
    const currency = pkg.currency || pkg['Moneda'] || pkg['Currency'];
    const activeRaw = pkg.active !== undefined ? pkg.active : (pkg['Activo'] !== undefined ? pkg['Activo'] : (pkg['Active'] !== undefined ? pkg['Active'] : true));
    const active = activeRaw === 'Sí' || activeRaw === 'Yes' || activeRaw === true || activeRaw === 'true';
    const categoryRaw = pkg.category || pkg['Categoría'] || pkg['Category'];
    const category = categoryRaw && categoryRaw !== 'N/A' ? categoryRaw : 'basic';
    const features = pkg.features || pkg['Características'] || pkg['Features'];
    const discountPercentage = pkg.discountPercentage || pkg['Descuento %'] || pkg['Descuento Máx.'] || pkg['Discount %'];
      const maxPurchases = pkg.maxPurchases || pkg['Máximo Compras'] || pkg['Máx. Compras'] || pkg['Com Válido Has'] || pkg['Max Purchases'];
      const validUntilRaw = pkg.validUntil || pkg['Válido Hasta'] || pkg['Valid Until'];
      const validUntil = validUntilRaw && validUntilRaw !== 'N/A' && validUntilRaw !== 'Ilimitado' && validUntilRaw !== 'Unlimited' ? new Date(validUntilRaw) : null;
    
    // Validar campos requeridos
    if (!name) {
      validationErrors.push({
        row: rowNumber,
        name: name || 'N/A',
        error: 'Campo requerido faltante: name es obligatorio'
      });
      continue;
    }
    
    // Validar que name sea único
    const existingPackage = await CreditPackage.findOne({ name: name });
    if (existingPackage) {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'Nombre de paquete ya existe en la base de datos'
      });
      continue;
    }
    
    // Validar que credits sea un número positivo si se proporciona
    if (credits && (isNaN(credits) || credits <= 0)) {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'Credits debe ser un número positivo'
      });
      continue;
    }
    
    // Validar que price sea un número positivo si se proporciona
    if (price && (isNaN(price) || price <= 0)) {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'Price debe ser un número positivo'
      });
      continue;
    }
    
    // Validar que active sea boolean
    if (active !== undefined && typeof active !== 'boolean') {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'Active debe ser true o false'
      });
      continue;
    }
  }
  
  // Si hay errores de validación, no importar nada (transaccional)
  if (validationErrors.length > 0) {
    results.success = false;
    results.total = packages.length;
    results.failed = packages.length;
    results.errors = validationErrors;
    
    console.log(`❌ Importación falló: ${validationErrors.length} errores de validación`);
    
    return res.status(400).json({
      success: false,
      message: 'Importación falló debido a errores de validación',
      ...results
    });
  }
  
  // Si no hay errores, proceder con la importación
  try {
    const packagesToCreate = packages.map((pkg, index) => {
      // Mapear nombres de columnas en español a inglés (igual que en validación)
      const packageId = pkg.packageId || pkg['ID Paquete'] || pkg['Package ID'];
      const name = pkg.name || pkg['Nombre'] || pkg['Name'];
      const description = pkg.description || pkg['Descripción'] || pkg['Description'];
      const credits = pkg.credits || pkg['Créditos'] || pkg['Credits'];
      const priceRaw = pkg.price || pkg['Precio'] || pkg['Price'];
      const price = priceRaw ? parseFloat(priceRaw.toString().replace(/[^0-9.-]/g, '')) : 0;
      const currency = pkg.currency || pkg['Moneda'] || pkg['Currency'];
      const activeRaw = pkg.active !== undefined ? pkg.active : (pkg['Activo'] !== undefined ? pkg['Activo'] : (pkg['Active'] !== undefined ? pkg['Active'] : true));
      const active = activeRaw === 'Sí' || activeRaw === 'Yes' || activeRaw === true || activeRaw === 'true';
      const categoryRaw = pkg.category || pkg['Categoría'] || pkg['Category'];
      const category = categoryRaw && categoryRaw !== 'N/A' ? categoryRaw : 'basic';
      const features = pkg.features || pkg['Características'] || pkg['Features'];
      const discountPercentage = pkg.discountPercentage || pkg['Descuento %'] || pkg['Descuento Máx.'] || pkg['Discount %'];
      const maxPurchases = pkg.maxPurchases || pkg['Máximo Compras'] || pkg['Com Válido Has'] || pkg['Max Purchases'];
      const validUntilRaw = pkg.validUntil || pkg['Válido Hasta'] || pkg['Valid Until'];
      const validUntil = validUntilRaw && validUntilRaw !== 'N/A' && validUntilRaw !== 'Ilimitado' && validUntilRaw !== 'Unlimited' ? new Date(validUntilRaw) : null;
      const effectivePrice = pkg.effectivePrice || pkg['Precio Efectivo'] || pkg['Precio (Efe Ahorros)'] || pkg['Effective Price'];
      const savings = pkg.savings || pkg['Ahorros'] || pkg['Efe Ahorros'] || pkg['Savings'];
      const pricePerCredit = pkg.pricePerCredit || pkg['Precio por Crédito'] || pkg['Precio por Categoría'] || pkg['Price Per Credit'];
      
      return {
        packageId: packageId || `CP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Usar ID del Excel o generar uno
        name: name,
        description: description || '',
        credits: parseInt(credits) || 0,
        price: parseFloat(price) || 0,
        currency: currency || 'USD',
        active: active,
        metadata: {
          category: category || 'basic',
          features: Array.isArray(features) ? features : (features && features !== 'N/A' ? features.split(',').map(f => f.trim()) : []),
          discountPercentage: parseFloat(discountPercentage) || 0,
          maxPurchases: maxPurchases && maxPurchases !== 'Ilimitado' && maxPurchases !== 'Unlimited' ? parseInt(maxPurchases) : null,
          validUntil: validUntil && validUntil !== 'Ilimitado' && validUntil !== 'Unlimited' ? new Date(validUntil) : null
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
    });
    
    const createdPackages = await CreditPackage.insertMany(packagesToCreate);
    
    results.imported = createdPackages.length;
    
    console.log(`✅ Importación exitosa: ${results.imported} paquetes de crédito importados`);
    
    res.json({
      success: true,
      message: `Importación exitosa: ${results.imported} paquetes de crédito importados`,
      ...results
    });
    
  } catch (error) {
    console.error('❌ Error durante la importación:', error);
    
    results.success = false;
    results.total = packages.length;
    results.failed = packages.length;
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

// POST /api/admin/firmware-packages/import - Import firmware packages from Excel (public for development)
router.post('/firmware-packages/import', asyncHandler(async (req, res) => {
  const { packages } = req.body;
  
  console.log(`📥 Importando ${packages.length} paquetes de firmware...`);
  console.log('📊 Datos recibidos:', JSON.stringify(packages, null, 2));
  
  if (!packages || !Array.isArray(packages) || packages.length === 0) {
    console.log('❌ Error: No se proporcionaron paquetes para importar');
    return res.status(400).json({
      error: 'INVALID_DATA',
      message: 'No se proporcionaron paquetes para importar'
    });
  }
  
  const results = {
    success: true,
    total: packages.length,
    imported: 0,
    failed: 0,
    errors: []
  };
  
  // Validar todos los paquetes primero
  const validationErrors = [];
  
  for (let i = 0; i < packages.length; i++) {
    const pkg = packages[i];
    const rowNumber = i + 2; // +2 porque Excel empieza en fila 1 y la primera es header
    
    // Mapear nombres de columnas en español a inglés
    const packageId = pkg.packageId || pkg['ID Paquete'] || pkg['Package ID'];
    const name = pkg.name || pkg['Nombre'] || pkg['Name'];
    const version = pkg.version || pkg['Versión'] || pkg['Version'];
    const description = pkg.description || pkg['Descripción'] || pkg['Description'];
    const costCredits = pkg.costCredits || pkg['Costo Créditos'] || pkg['Cost Credits'];
    const fileSize = pkg.fileSize || pkg['Tamaño Archivo'] || pkg['File Size'];
    const sha256 = pkg.sha256 || pkg['SHA256'] || pkg['Hash'];
    const filePath = pkg.filePath || pkg['Ruta Archivo'] || pkg['File Path'];
    const supportedGenerations = pkg.supportedGenerations || pkg['Generaciones Soportadas'] || pkg['Generaciones'] || pkg['Supported Generations'];
    const supportedModels = pkg.supportedModels || pkg['Modelos Soportados'] || pkg['Modelos'] || pkg['Supported Models'];
    const activeRaw = pkg.active !== undefined ? pkg.active : (pkg['Activo'] !== undefined ? pkg['Activo'] : (pkg['Compatible'] !== undefined ? pkg['Compatible'] : (pkg['Active'] !== undefined ? pkg['Active'] : true)));
    const active = activeRaw === 'Sí' || activeRaw === 'Yes' || activeRaw === true || activeRaw === 'true';
    const compatibility = pkg.compatibility || pkg['Compatibilidad'] || pkg['Compatibility'];
    const powerGain = pkg.powerGain || pkg['Ganancia Potencia'] || pkg['Power Gain'];
    const torqueGain = pkg.torqueGain || pkg['Ganancia Torque'] || pkg['Torque Gain'];
    const fuelSavings = pkg.fuelSavings || pkg['Ahorro Combustible'] || pkg['Fuel Savings'];
    const emissionReduction = pkg.emissionReduction || pkg['Reducción Emisiones'] || pkg['Emission Reduction'];
    const requiresModsRaw = pkg.requiresMods || pkg['Requiere Modificaciones'] || pkg['Requiere Mods'] || pkg['Requires Modifications'];
    const requiresMods = requiresModsRaw === 'Sí' || requiresModsRaw === 'Yes' || requiresModsRaw === true || requiresModsRaw === 'true';
    const features = pkg.features || pkg['Características'] || pkg['Features'];
    const downloads = pkg.downloads || pkg['Descargas'] || pkg['Downloads'];
    const successfulOps = pkg.successfulOps || pkg['Éxitos'] || pkg['Successful Operations'];
    const failedOps = pkg.failedOps || pkg['Fallos'] || pkg['Failed Operations'];
    const averageRating = pkg.averageRating || pkg['Rating'] || pkg['% Éxito'] || pkg['Average Rating'];
    const totalRatings = pkg.totalRatings || pkg['Puntuación'] || pkg['Total Ratings'];
    
    // Validar campos requeridos
    if (!name) {
      validationErrors.push({
        row: rowNumber,
        name: name || 'N/A',
        error: 'Campo requerido faltante: name es obligatorio'
      });
      continue;
    }
    
    // Validar que packageId sea único si se proporciona
    if (packageId) {
      const existingPackage = await FirmwarePackage.findOne({ packageId: packageId });
      if (existingPackage) {
        validationErrors.push({
          row: rowNumber,
          name: name,
          error: 'ID Paquete ya existe en la base de datos'
        });
        continue;
      }
    }
    
    // Validar que costCredits sea un número positivo si se proporciona
    if (costCredits && (isNaN(costCredits) || costCredits <= 0)) {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'CostCredits debe ser un número positivo'
      });
      continue;
    }
    
    // Validar que fileSize sea un número positivo si se proporciona
    if (fileSize && (isNaN(fileSize) || fileSize <= 0)) {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'FileSize debe ser un número positivo'
      });
      continue;
    }
    
    // Validar que active sea boolean
    if (active !== undefined && typeof active !== 'boolean') {
      validationErrors.push({
        row: rowNumber,
        name: name,
        error: 'Active debe ser true o false'
      });
      continue;
    }
  }
  
  // Si hay errores de validación, no importar nada (transaccional)
  if (validationErrors.length > 0) {
    results.success = false;
    results.total = packages.length;
    results.failed = packages.length;
    results.errors = validationErrors;
    
    console.log(`❌ Importación falló: ${validationErrors.length} errores de validación`);
    
    return res.status(400).json({
      success: false,
      message: 'Importación falló debido a errores de validación',
      ...results
    });
  }
  
  // Si no hay errores, proceder con la importación
  try {
    const packagesToCreate = packages.map((pkg, index) => {
      // Mapear nombres de columnas en español a inglés (igual que en validación)
      const packageId = pkg.packageId || pkg['ID Paquete'] || pkg['Package ID'];
      const name = pkg.name || pkg['Nombre'] || pkg['Name'];
      const version = pkg.version || pkg['Versión'] || pkg['Version'];
      const description = pkg.description || pkg['Descripción'] || pkg['Description'];
      const costCredits = pkg.costCredits || pkg['Costo Créditos'] || pkg['Cost Credits'];
      const fileSize = pkg.fileSize || pkg['Tamaño Archivo'] || pkg['File Size'];
      const sha256 = pkg.sha256 || pkg['SHA256'] || pkg['Hash'];
      const filePath = pkg.filePath || pkg['Ruta Archivo'] || pkg['File Path'];
      const supportedGenerations = pkg.supportedGenerations || pkg['Generaciones Soportadas'] || pkg['Generaciones'] || pkg['Supported Generations'];
      const supportedModels = pkg.supportedModels || pkg['Modelos Soportados'] || pkg['Modelos'] || pkg['Supported Models'];
      const activeRaw = pkg.active !== undefined ? pkg.active : (pkg['Activo'] !== undefined ? pkg['Activo'] : (pkg['Compatible'] !== undefined ? pkg['Compatible'] : (pkg['Active'] !== undefined ? pkg['Active'] : true)));
    const active = activeRaw === 'Sí' || activeRaw === 'Yes' || activeRaw === true || activeRaw === 'true';
      const compatibility = pkg.compatibility || pkg['Compatibilidad'] || pkg['Compatibility'];
      const powerGain = pkg.powerGain || pkg['Ganancia Potencia'] || pkg['Power Gain'];
      const torqueGain = pkg.torqueGain || pkg['Ganancia Torque'] || pkg['Torque Gain'];
      const fuelSavings = pkg.fuelSavings || pkg['Ahorro Combustible'] || pkg['Fuel Savings'];
      const emissionReduction = pkg.emissionReduction || pkg['Reducción Emisiones'] || pkg['Emission Reduction'];
      const requiresModsRaw = pkg.requiresMods || pkg['Requiere Modificaciones'] || pkg['Requiere Mods'] || pkg['Requires Modifications'];
      const requiresMods = requiresModsRaw === 'Sí' || requiresModsRaw === 'Yes' || requiresModsRaw === true || requiresModsRaw === 'true';
      const features = pkg.features || pkg['Características'] || pkg['Features'];
      const downloads = pkg.downloads || pkg['Descargas'] || pkg['Downloads'];
      const successfulOps = pkg.successfulOps || pkg['Éxitos'] || pkg['Successful Operations'];
      const failedOps = pkg.failedOps || pkg['Fallos'] || pkg['Failed Operations'];
      const averageRating = pkg.averageRating || pkg['Rating'] || pkg['% Éxito'] || pkg['Average Rating'];
      const totalRatings = pkg.totalRatings || pkg['Puntuación'] || pkg['Total Ratings'];
      
      return {
        packageId: packageId || `FP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Usar ID del Excel o generar uno
        name: name,
        description: description || '',
        filePath: filePath || `/firmware/${name}_${version}.bin`,
        sha256: sha256 || '0000000000000000000000000000000000000000000000000000000000000000',
        costCredits: parseInt(costCredits) || 50, // Valor por defecto si no se especifica
        supportedGenerations: Array.isArray(supportedGenerations) ? supportedGenerations : (supportedGenerations && supportedGenerations !== 'N/A' ? supportedGenerations.split(',').map(g => g.trim()) : ['gen1', 'gen2', 'gen3']),
        supportedModels: Array.isArray(supportedModels) ? supportedModels : (supportedModels && supportedModels !== 'N/A' ? supportedModels.split(',').map(m => m.trim()) : []),
        active: active,
        metadata: {
          version: version || '1.0.0', // Versión por defecto si no se especifica
          size: fileSize ? parseInt(fileSize) : 1024,
          compatibility: compatibility || 'Universal',
          powerGain: powerGain || 'N/A',
          torqueGain: torqueGain || 'N/A',
          fuelSavings: fuelSavings || 'N/A',
          emissionReduction: emissionReduction || 'N/A',
          requiresMods: requiresMods || false,
          features: Array.isArray(features) ? features : (features ? features.split(',').map(f => f.trim()) : []),
          changelog: []
        },
        statistics: {
          downloads: parseInt(downloads) || 0,
          successfulOperations: parseInt(successfulOps) || 0,
          failedOperations: parseInt(failedOps) || 0,
          averageRating: parseFloat(averageRating) || 0,
          totalRatings: parseInt(totalRatings) || 0
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
    });
    
    const createdPackages = await FirmwarePackage.insertMany(packagesToCreate);
    
    results.imported = createdPackages.length;
    
    console.log(`✅ Importación exitosa: ${results.imported} paquetes de firmware importados`);
    
    res.json({
      success: true,
      message: `Importación exitosa: ${results.imported} paquetes de firmware importados`,
      ...results
    });
    
  } catch (error) {
    console.error('❌ Error durante la importación:', error);
    
    results.success = false;
    results.total = packages.length;
    results.failed = packages.length;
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
