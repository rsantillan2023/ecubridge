const Joi = require('joi');

// Device validation schemas
const deviceIdSchema = Joi.string().min(1).max(50).required();

const deviceSchema = Joi.object({
  deviceId: deviceIdSchema,
  serialNumber: Joi.string().min(1).max(50).required(),
  productionDate: Joi.date().iso().required(),
  factorySite: Joi.string().min(1).max(100).required(),
  manufacturerEmail: Joi.string().email({ tlds: { allow: false } }).required(),
  status: Joi.string().valid('available', 'en_cliente', 'maintenance').default('available'),
  credits: Joi.number().integer().min(0).default(10),
  reservedCredits: Joi.number().integer().min(0).default(0)
});

const deviceUpdateSchema = Joi.object({
  // deviceId y serialNumber no se pueden modificar - son identificadores únicos
  productionDate: Joi.date().optional(),
  factorySite: Joi.string().min(1).max(100).optional(),
  manufacturerEmail: Joi.string().email({ tlds: { allow: false } }).optional(),
  status: Joi.string().valid('available', 'en_cliente', 'maintenance').optional(),
  credits: Joi.number().integer().min(0).optional(),
  reservedCredits: Joi.number().integer().min(0).optional(),
  provisionToken: Joi.string().optional(),
  metadata: Joi.object().optional()
}).min(1);

// Payment validation schemas
const paymentSchema = Joi.object({
  deviceId: deviceIdSchema,
  packageId: Joi.string().min(1).max(50).required(),
  price: Joi.number().positive().required(),
  currency: Joi.string().valid('ARS', 'USD', 'EUR').default('ARS'),
  credits: Joi.number().integer().positive().required()
});

const webhookSchema = Joi.object({
  type: Joi.string().required(),
  data: Joi.object({
    id: Joi.string().required()
  }).required(),
  action: Joi.string(),
  api_version: Joi.string(),
  date_created: Joi.string(),
  id: Joi.number(),
  live_mode: Joi.boolean(),
  user_id: Joi.number()
});

// Credit package validation schemas
const creditPackageSchema = Joi.object({
  packageId: Joi.string().min(1).max(50).required(),
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).allow(''),
  price: Joi.number().positive().required(),
  currency: Joi.string().valid('ARS', 'USD', 'EUR').default('ARS'),
  credits: Joi.number().integer().positive().required(),
  active: Joi.boolean().default(true),
  metadata: Joi.object({
    category: Joi.string().valid('basic', 'standard', 'premium', 'professional', 'enterprise').default('basic'),
    features: Joi.array().items(Joi.string()),
    discountPercentage: Joi.number().min(0).max(100).default(0),
    maxPurchases: Joi.number().integer().positive(),
    validUntil: Joi.date().iso()
  }).default({})
});

// Firmware package validation schemas
const firmwarePackageSchema = Joi.object({
  packageId: Joi.string().min(1).max(50).required(),
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).allow(''),
  version: Joi.string().min(1).max(20).required(),
  price: Joi.number().integer().min(0).required(),
  active: Joi.boolean().default(true),
  metadata: Joi.object({
    category: Joi.string().valid('ecu_update', 'performance', 'diagnostic', 'backup').required(),
    compatibleECUs: Joi.array().items(Joi.string()).min(1).required(),
    fileSize: Joi.number().integer().positive().required(),
    checksum: Joi.string().length(64).required(),
    features: Joi.array().items(Joi.string()),
    requirements: Joi.object({
      minFirmwareVersion: Joi.string(),
      maxFirmwareVersion: Joi.string(),
      hardwareVersion: Joi.string()
    })
  }).required()
});

// Operation validation schemas
const operationSchema = Joi.object({
  deviceId: deviceIdSchema,
  firmwarePackageId: Joi.string().min(1).max(50).required(),
  operationType: Joi.string().valid('flash', 'backup', 'diagnostic').required(),
  targetECU: Joi.string().min(1).max(50).required()
});

const operationUpdateSchema = Joi.object({
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'failed', 'cancelled'),
  progress: Joi.number().min(0).max(100),
  message: Joi.string().max(500),
  error: Joi.string().max(1000)
}).min(1);

// Admin validation schemas
const adminSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  role: Joi.string().valid('super_admin', 'admin', 'operator').default('admin'),
  permissions: Joi.array().items(Joi.string()),
  profile: Joi.object({
    firstName: Joi.string().max(50).allow(''),
    lastName: Joi.string().max(50).allow(''),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).allow('')
  }).default({}),
  preferences: Joi.object({
    language: Joi.string().valid('es', 'en').default('es'),
    timezone: Joi.string().default('America/Argentina/Buenos_Aires'),
    notifications: Joi.object({
      email: Joi.boolean().default(true),
      push: Joi.boolean().default(true)
    }).default({})
  }).default({})
});

const adminUpdateSchema = Joi.object({
  email: Joi.string().email(),
  role: Joi.string().valid('super_admin', 'admin', 'operator'),
  permissions: Joi.array().items(Joi.string()),
  isActive: Joi.boolean(),
  profile: Joi.object({
    firstName: Joi.string().max(50).allow(''),
    lastName: Joi.string().max(50).allow(''),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).allow('')
  }),
  preferences: Joi.object({
    language: Joi.string().valid('es', 'en'),
    timezone: Joi.string(),
    notifications: Joi.object({
      email: Joi.boolean(),
      push: Joi.boolean()
    })
  })
}).min(1);

const adminLoginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

// Credit transaction validation schemas
const creditReserveSchema = Joi.object({
  deviceId: deviceIdSchema,
  credits: Joi.number().integer().positive().required()
});

const creditCommitSchema = Joi.object({
  deviceId: deviceIdSchema,
  credits: Joi.number().integer().positive().required(),
  operationId: Joi.string().min(1).max(50).required()
});

const creditReleaseSchema = Joi.object({
  deviceId: deviceIdSchema,
  credits: Joi.number().integer().positive().required()
});

// File validation schemas
const fileUploadSchema = Joi.object({
  type: Joi.string().valid('firmware', 'backup', 'log', 'image').required(),
  category: Joi.string().min(1).max(50).required(),
  metadata: Joi.object({
    originalName: Joi.string().required(),
    mimeType: Joi.string().required(),
    size: Joi.number().integer().positive().required()
  }).required()
});

// Query validation schemas
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid('createdAt', 'updatedAt', 'name', 'price', 'credits').default('createdAt'),
  order: Joi.string().valid('asc', 'desc').default('desc')
});

const deviceQuerySchema = paginationSchema.keys({
  status: Joi.string().valid('available', 'en_cliente', 'maintenance'),
  factorySite: Joi.string(),
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso()
});

const paymentQuerySchema = paginationSchema.keys({
  status: Joi.string().valid('pending', 'confirmed', 'failed', 'cancelled'),
  deviceId: deviceIdSchema,
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso()
});

const operationQuerySchema = paginationSchema.keys({
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'failed', 'cancelled'),
  deviceId: deviceIdSchema,
  operationType: Joi.string().valid('flash', 'backup', 'diagnostic'),
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso()
});

// Validation middleware factory
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    console.log(`🔍 Validando ${property}:`, JSON.stringify(req[property], null, 2));
    
    // Limpiar email si existe
    if (req[property] && req[property].manufacturerEmail) {
      req[property].manufacturerEmail = req[property].manufacturerEmail.trim();
    }
    
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      console.log('❌ Error de validación:', error.details);
      
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));

      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: errorDetails
      });
    }

    req[property] = value;
    next();
  };
};

// Specific validation middlewares
const validateDevice = validate(deviceSchema);
const validateDeviceUpdate = validate(deviceUpdateSchema);
const validateDeviceId = (req, res, next) => {
  const { error, value } = deviceIdSchema.validate(req.params.deviceId, {
    abortEarly: false,
    stripUnknown: true
  });
  
  if (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }))
    });
  }
  
  req.params.deviceId = value;
  next();
};
const validatePayment = validate(paymentSchema);
const validateWebhook = validate(webhookSchema);
const validateCreditPackage = validate(creditPackageSchema);
const validateFirmwarePackage = validate(firmwarePackageSchema);
const validateOperation = validate(operationSchema);
const validateOperationUpdate = validate(operationUpdateSchema);
const validateAdmin = validate(adminSchema);
const validateAdminUpdate = validate(adminUpdateSchema);
const validateAdminLogin = validate(adminLoginSchema);
const validateCreditReserve = validate(creditReserveSchema);
const validateCreditCommit = validate(creditCommitSchema);
const validateCreditRelease = validate(creditReleaseSchema);
const validateFileUpload = validate(fileUploadSchema);
const validateDeviceQuery = validate(deviceQuerySchema, 'query');
const validatePaymentQuery = validate(paymentQuerySchema, 'query');
const validateOperationQuery = validate(operationQuerySchema, 'query');

module.exports = {
  validate,
  validateDevice,
  validateDeviceUpdate,
  validateDeviceId,
  validatePayment,
  validateWebhook,
  validateCreditPackage,
  validateFirmwarePackage,
  validateOperation,
  validateOperationUpdate,
  validateAdmin,
  validateAdminUpdate,
  validateAdminLogin,
  validateCreditReserve,
  validateCreditCommit,
  validateCreditRelease,
  validateFileUpload,
  validateDeviceQuery,
  validatePaymentQuery,
  validateOperationQuery
};
