const express = require('express');
const { authenticateToken, requireAdmin, requirePermission } = require('../middleware/auth');
const { validateCreditPackage, validateFirmwarePackage, validateDeviceQuery } = require('../middleware/validation');
const { asyncHandler, NotFoundError } = require('../middleware/errorHandler');

const router = express.Router();

// Import models
const CreditPackage = require('../models/CreditPackage');
const FirmwarePackage = require('../models/FirmwarePackage');

// GET /api/catalog/credits - Get credit packages
router.get('/credits', asyncHandler(async (req, res) => {
  const { category, minPrice, maxPrice, active } = req.query;
  
  // Build filter
  const filter = {};
  if (active !== undefined) {
    filter.active = active === 'true' || active === true;
  }
  if (category) filter['metadata.category'] = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseInt(minPrice);
    if (maxPrice) filter.price.$lte = parseInt(maxPrice);
  }

  const packages = await CreditPackage.find(filter)
    .sort({ price: 1 })
    .select('-__v');

  res.json({
    packages: packages.map(pkg => pkg.getSummary()),
    total: packages.length
  });
}));

// GET /api/catalog/credits/:packageId - Get specific credit package
router.get('/credits/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await CreditPackage.findOne({ packageId, active: true });
  if (!package) {
    throw new NotFoundError('Credit package not found');
  }

  res.json({
    package: package.getSummary()
  });
}));

// POST /api/catalog/credits - Create credit package (admin only)
router.post('/credits', validateCreditPackage, asyncHandler(async (req, res) => {
  const package = new CreditPackage(req.body);
  await package.save();

  res.status(201).json({
    message: 'Credit package created successfully',
    package: package.getSummary()
  });
}));

// PUT /api/catalog/credits/:packageId - Update credit package (admin only)
router.put('/credits/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await CreditPackage.findOneAndUpdate(
    { packageId },
    { ...req.body, updatedAt: new Date() },
    { new: true, runValidators: true }
  );

  if (!package) {
    throw new NotFoundError('Credit package not found');
  }

  res.json({
    message: 'Credit package updated successfully',
    package: package.getSummary()
  });
}));

// DELETE /api/catalog/credits/:packageId - Delete credit package (admin only)
router.delete('/credits/:packageId', authenticateToken, requireAdmin, requirePermission('delete_catalog'), asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await CreditPackage.findOneAndUpdate(
    { packageId },
    { active: false, updatedAt: new Date() },
    { new: true }
  );

  if (!package) {
    throw new NotFoundError('Credit package not found');
  }

  res.json({
    message: 'Credit package deactivated successfully',
    packageId: package.packageId
  });
}));

// GET /api/catalog/firmware - Get firmware packages
router.get('/firmware', asyncHandler(async (req, res) => {
  const { category, compatibleECU, active } = req.query;
  
  // Build filter
  const filter = {};
  if (active !== undefined) {
    filter.active = active === 'true' || active === true;
  }
  if (category) filter['metadata.category'] = category;
  if (compatibleECU) filter['metadata.compatibleECUs'] = compatibleECU;

  const packages = await FirmwarePackage.find(filter)
    .sort({ name: 1 })
    .select('-__v');

  res.json({
    packages: packages.map(pkg => ({
      packageId: pkg.packageId,
      name: pkg.name,
      description: pkg.description,
      version: pkg.metadata.version,
      price: pkg.costCredits,
      active: pkg.active,
      metadata: {
        category: pkg.metadata.category,
        compatibleECUs: pkg.metadata.compatibleECUs,
        fileSize: pkg.metadata.size,
        features: pkg.metadata.features,
        requirements: pkg.metadata.requirements
      },
      createdAt: pkg.createdAt,
      updatedAt: pkg.updatedAt
    })),
    total: packages.length
  });
}));

// GET /api/catalog/firmware/:packageId - Get specific firmware package
router.get('/firmware/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await FirmwarePackage.findOne({ packageId, active: true });
  if (!package) {
    throw new NotFoundError('Firmware package not found');
  }

  res.json({
    package: {
      packageId: package.packageId,
      name: package.name,
      description: package.description,
      version: package.metadata.version,
      price: package.costCredits,
      active: package.active,
      metadata: {
        category: package.metadata.category,
        compatibleECUs: package.metadata.compatibleECUs,
        fileSize: package.metadata.size,
        checksum: package.sha256,
        features: package.metadata.features,
        requirements: package.metadata.requirements
      },
      createdAt: package.createdAt,
      updatedAt: package.updatedAt
    }
  });
}));

// POST /api/catalog/firmware - Create firmware package (admin only)
router.post('/firmware', validateFirmwarePackage, asyncHandler(async (req, res) => {
  const package = new FirmwarePackage(req.body);
  await package.save();

  res.status(201).json({
    message: 'Firmware package created successfully',
    package: {
      packageId: package.packageId,
      name: package.name,
      version: package.version,
      price: package.price,
      metadata: package.metadata
    }
  });
}));

// PUT /api/catalog/firmware/:packageId - Update firmware package (admin only)
router.put('/firmware/:packageId', asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await FirmwarePackage.findOneAndUpdate(
    { packageId },
    { ...req.body, updatedAt: new Date() },
    { new: true, runValidators: true }
  );

  if (!package) {
    throw new NotFoundError('Firmware package not found');
  }

  res.json({
    message: 'Firmware package updated successfully',
    package: {
      packageId: package.packageId,
      name: package.name,
      version: package.version,
      price: package.price,
      metadata: package.metadata
    }
  });
}));

// DELETE /api/catalog/firmware/:packageId - Delete firmware package (admin only)
router.delete('/firmware/:packageId', authenticateToken, requireAdmin, requirePermission('delete_catalog'), asyncHandler(async (req, res) => {
  const { packageId } = req.params;
  
  const package = await FirmwarePackage.findOneAndUpdate(
    { packageId },
    { active: false, updatedAt: new Date() },
    { new: true }
  );

  if (!package) {
    throw new NotFoundError('Firmware package not found');
  }

  res.json({
    message: 'Firmware package deactivated successfully',
    packageId: package.packageId
  });
}));

// GET /api/catalog/categories - Get available categories
router.get('/categories', asyncHandler(async (req, res) => {
  const creditCategories = await CreditPackage.distinct('metadata.category');
  const firmwareCategories = await FirmwarePackage.distinct('metadata.category');

  res.json({
    creditCategories,
    firmwareCategories,
    allCategories: [...new Set([...creditCategories, ...firmwareCategories])]
  });
}));

// GET /api/catalog/compatible-ecus - Get compatible ECUs
router.get('/compatible-ecus', asyncHandler(async (req, res) => {
  const compatibleECUs = await FirmwarePackage.distinct('metadata.compatibleECUs');
  
  // Flatten the array of arrays
  const allECUs = [...new Set(compatibleECUs.flat())];

  res.json({
    compatibleECUs: allECUs,
    total: allECUs.length
  });
}));

// GET /api/catalog/search - Search packages
router.get('/search', asyncHandler(async (req, res) => {
  const { q, type, category } = req.query;
  
  if (!q || q.length < 2) {
    return res.status(400).json({
      error: 'SEARCH_QUERY_REQUIRED',
      message: 'Search query must be at least 2 characters'
    });
  }

  const results = {
    creditPackages: [],
    firmwarePackages: []
  };

  // Search credit packages
  if (!type || type === 'credits') {
    const creditFilter = {
      active: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { packageId: { $regex: q, $options: 'i' } }
      ]
    };
    
    if (category) creditFilter['metadata.category'] = category;
    
    results.creditPackages = await CreditPackage.find(creditFilter)
      .limit(10)
      .select('packageId name description price credits metadata.category');
  }

  // Search firmware packages
  if (!type || type === 'firmware') {
    const firmwareFilter = {
      active: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { packageId: { $regex: q, $options: 'i' } },
        { 'metadata.compatibleECUs': { $regex: q, $options: 'i' } }
      ]
    };
    
    if (category) firmwareFilter['metadata.category'] = category;
    
    results.firmwarePackages = await FirmwarePackage.find(firmwareFilter)
      .limit(10)
      .select('packageId name description version price metadata.category metadata.compatibleECUs');
  }

  const totalResults = results.creditPackages.length + results.firmwarePackages.length;

  res.json({
    query: q,
    results,
    total: totalResults,
    creditPackagesCount: results.creditPackages.length,
    firmwarePackagesCount: results.firmwarePackages.length
  });
}));

// GET /api/catalog/stats - Get catalog statistics (admin only)
router.get('/stats', authenticateToken, requireAdmin, requirePermission('read_catalog'), asyncHandler(async (req, res) => {
  const creditStats = await CreditPackage.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: { $sum: { $cond: ['$active', 1, 0] } },
        inactive: { $sum: { $cond: ['$active', 0, 1] } },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        totalCredits: { $sum: '$credits' }
      }
    }
  ]);

  const firmwareStats = await FirmwarePackage.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: { $sum: { $cond: ['$active', 1, 0] } },
        inactive: { $sum: { $cond: ['$active', 0, 1] } },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        totalSize: { $sum: '$metadata.fileSize' }
      }
    }
  ]);

  const categoryStats = await CreditPackage.aggregate([
    { $match: { active: true } },
    { $group: { _id: '$metadata.category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  res.json({
    creditPackages: creditStats[0] || {
      total: 0,
      active: 0,
      inactive: 0,
      avgPrice: 0,
      minPrice: 0,
      maxPrice: 0,
      totalCredits: 0
    },
    firmwarePackages: firmwareStats[0] || {
      total: 0,
      active: 0,
      inactive: 0,
      avgPrice: 0,
      minPrice: 0,
      maxPrice: 0,
      totalSize: 0
    },
    categoryStats
  });
}));

module.exports = router;
