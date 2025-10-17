const mongoose = require('mongoose');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Import models
const Device = require('../src/models/Device');
const Admin = require('../src/models/Admin');
const CreditPackage = require('../src/models/CreditPackage');
const FirmwarePackage = require('../src/models/FirmwarePackage');
const Payment = require('../src/models/Payment');
const CreditTransaction = require('../src/models/CreditTransaction');
const Operation = require('../src/models/Operation');

async function resetDatabase() {
  try {
    console.log('🔄 Conectando a MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecubridge');
    console.log('✅ Conectado a MongoDB');

    console.log('🗑️  Limpiando base de datos...');
    
    // Clear all collections
    await Device.deleteMany({});
    await Admin.deleteMany({});
    await CreditPackage.deleteMany({});
    await FirmwarePackage.deleteMany({});
    await Payment.deleteMany({});
    await CreditTransaction.deleteMany({});
    await Operation.deleteMany({});
    
    console.log('✅ Base de datos limpiada');

    console.log('🌱 Poblando con datos de prueba...');
    
    // Create admin user
    const admin = new Admin({
      username: 'admin',
      email: 'admin@ecubridge.com',
      password: 'admin123',
      role: 'super_admin',
      profile: {
        firstName: 'Admin',
        lastName: 'User'
      }
    });
    await admin.save();
    console.log('✅ Usuario admin creado');

    // Create test devices
    const devices = [
      {
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date('2024-01-15'),
        factorySite: 'Factory A',
        manufacturerEmail: 'factory-a@ecubridge.com',
        status: 'available',
        credits: 25,
        reservedCredits: 0
      },
      {
        deviceId: 'ECUBRIDGE-0002',
        serialNumber: 'SN0002',
        productionDate: new Date('2024-01-20'),
        factorySite: 'Factory B',
        manufacturerEmail: 'factory-b@ecubridge.com',
        status: 'en_cliente',
        credits: 15,
        reservedCredits: 5
      },
      {
        deviceId: 'ECUBRIDGE-0003',
        serialNumber: 'SN0003',
        productionDate: new Date('2024-02-01'),
        factorySite: 'Factory A',
        manufacturerEmail: 'factory-a@ecubridge.com',
        status: 'maintenance',
        credits: 0,
        reservedCredits: 0
      }
    ];

    for (const deviceData of devices) {
      const device = new Device(deviceData);
      await device.save();
    }
    console.log('✅ Dispositivos de prueba creados');

    // Create credit packages
    const creditPackages = [
      {
        packageId: 'CREDITS-001',
        name: 'Paquete Básico',
        description: 'Perfecto para empezar',
        price: 1000, // $10.00
        currency: 'ARS',
        credits: 10,
        active: true,
        metadata: {
          category: 'basic',
          features: ['Soporte básico', 'Actualizaciones estándar']
        }
      },
      {
        packageId: 'CREDITS-002',
        name: 'Paquete Estándar',
        description: 'Ideal para uso regular',
        price: 2500, // $25.00
        currency: 'ARS',
        credits: 30,
        active: true,
        metadata: {
          category: 'standard',
          features: ['Soporte prioritario', 'Actualizaciones rápidas', 'Backup automático']
        }
      },
      {
        packageId: 'CREDITS-003',
        name: 'Paquete Premium',
        description: 'Para profesionales',
        price: 5000, // $50.00
        currency: 'ARS',
        credits: 75,
        active: true,
        metadata: {
          category: 'premium',
          features: ['Soporte 24/7', 'Actualizaciones inmediatas', 'Backup automático', 'Diagnósticos avanzados']
        }
      }
    ];

    for (const packageData of creditPackages) {
      const creditPackage = new CreditPackage(packageData);
      await creditPackage.save();
    }
    console.log('✅ Paquetes de créditos creados');

    // Create firmware packages
    const firmwarePackages = [
      {
        packageId: 'FIRMWARE-001',
        name: 'Actualización ECU Básica',
        description: 'Actualización estándar del firmware ECU',
        version: '1.2.3',
        price: 5,
        active: true,
        metadata: {
          category: 'ecu_update',
          compatibleECUs: ['ECU-001', 'ECU-002'],
          fileSize: 1024000, // 1MB
          checksum: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
          features: ['Mejoras de rendimiento', 'Corrección de bugs'],
          requirements: {
            minFirmwareVersion: '1.0.0',
            maxFirmwareVersion: '1.1.9'
          }
        }
      },
      {
        packageId: 'FIRMWARE-002',
        name: 'Paquete de Diagnóstico',
        description: 'Herramientas de diagnóstico avanzado',
        version: '2.1.0',
        price: 8,
        active: true,
        metadata: {
          category: 'diagnostic',
          compatibleECUs: ['ECU-001', 'ECU-002', 'ECU-003'],
          fileSize: 2048000, // 2MB
          checksum: 'b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567',
          features: ['Diagnóstico completo', 'Reportes detallados', 'Historial de errores'],
          requirements: {
            minFirmwareVersion: '1.5.0'
          }
        }
      }
    ];

    for (const firmwareData of firmwarePackages) {
      const firmwarePackage = new FirmwarePackage(firmwareData);
      await firmwarePackage.save();
    }
    console.log('✅ Paquetes de firmware creados');

    console.log('🎉 Base de datos reseteada y poblada correctamente');
    console.log('');
    console.log('🔑 Credenciales de prueba:');
    console.log('- Usuario: admin');
    console.log('- Contraseña: admin123');
    console.log('');
    console.log('📱 Dispositivos de prueba:');
    console.log('- ECUBRIDGE-0001 (25 créditos, disponible)');
    console.log('- ECUBRIDGE-0002 (15 créditos, en uso)');
    console.log('- ECUBRIDGE-0003 (0 créditos, mantenimiento)');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
    process.exit(0);
  }
}

resetDatabase();
