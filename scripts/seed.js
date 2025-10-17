const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models
const Device = require('../backend/src/models/Device');
const CreditPackage = require('../backend/src/models/CreditPackage');
const FirmwarePackage = require('../backend/src/models/FirmwarePackage');
const Payment = require('../backend/src/models/Payment');
const CreditTransaction = require('../backend/src/models/CreditTransaction');
const Operation = require('../backend/src/models/Operation');

// Load seed data
const devicesData = JSON.parse(fs.readFileSync(path.join(__dirname, '../database/seeds/devices.json'), 'utf8'));
const creditPackagesData = JSON.parse(fs.readFileSync(path.join(__dirname, '../database/seeds/credit-packages.json'), 'utf8'));
const firmwarePackagesData = JSON.parse(fs.readFileSync(path.join(__dirname, '../database/seeds/firmware-packages.json'), 'utf8'));

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecubridge', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Device.deleteMany({});
    await CreditPackage.deleteMany({});
    await FirmwarePackage.deleteMany({});
    await Payment.deleteMany({});
    await CreditTransaction.deleteMany({});
    await Operation.deleteMany({});
    
    console.log('✅ Existing data cleared');

    // Seed Devices
    console.log('📱 Seeding devices...');
    for (const deviceData of devicesData) {
      const device = new Device(deviceData);
      await device.save();
      console.log(`  ✅ Created device: ${device.deviceId}`);
    }

    // Seed Credit Packages
    console.log('💰 Seeding credit packages...');
    for (const packageData of creditPackagesData) {
      const creditPackage = new CreditPackage(packageData);
      await creditPackage.save();
      console.log(`  ✅ Created credit package: ${creditPackage.packageId}`);
    }

    // Seed Firmware Packages
    console.log('🔧 Seeding firmware packages...');
    for (const packageData of firmwarePackagesData) {
      const firmwarePackage = new FirmwarePackage(packageData);
      await firmwarePackage.save();
      console.log(`  ✅ Created firmware package: ${firmwarePackage.packageId}`);
    }

    // Create sample payments
    console.log('💳 Creating sample payments...');
    const samplePayments = [
      {
        paymentId: 'pay_sample_001',
        preferenceId: 'pref_sample_001',
        deviceId: 'ECUBRIDGE-0002',
        packageId: 'pkg_standard_25',
        price: 11990,
        currency: 'ARS',
        credits: 25,
        status: 'confirmed',
        mpPaymentId: '123456789',
        idempotencyKey: 'idem_sample_001',
        createdAt: new Date('2025-01-20T14:30:00Z'),
        confirmedAt: new Date('2025-01-20T14:35:00Z')
      },
      {
        paymentId: 'pay_sample_002',
        preferenceId: 'pref_sample_002',
        deviceId: 'ECUBRIDGE-0005',
        packageId: 'pkg_premium_50',
        price: 22990,
        currency: 'ARS',
        credits: 50,
        status: 'confirmed',
        mpPaymentId: '987654321',
        idempotencyKey: 'idem_sample_002',
        createdAt: new Date('2025-01-22T08:00:00Z'),
        confirmedAt: new Date('2025-01-22T08:05:00Z')
      }
    ];

    for (const paymentData of samplePayments) {
      const payment = new Payment(paymentData);
      await payment.save();
      console.log(`  ✅ Created payment: ${payment.paymentId}`);
    }

    // Create sample credit transactions
    console.log('📊 Creating sample credit transactions...');
    const sampleTransactions = [
      {
        transactionId: 'tx_sample_001',
        deviceId: 'ECUBRIDGE-0002',
        paymentId: 'pay_sample_001',
        type: 'purchase',
        creditsDelta: 25,
        balanceBefore: 10,
        balanceAfter: 35,
        reason: 'Purchase Pack Estándar - 25 créditos',
        createdAt: new Date('2025-01-20T14:35:00Z')
      },
      {
        transactionId: 'tx_sample_002',
        deviceId: 'ECUBRIDGE-0002',
        type: 'charge',
        creditsDelta: -5,
        balanceBefore: 35,
        balanceAfter: 30,
        reason: 'Firmware operation - Remap Sport v1.0',
        createdAt: new Date('2025-01-20T15:00:00Z')
      },
      {
        transactionId: 'tx_sample_003',
        deviceId: 'ECUBRIDGE-0005',
        paymentId: 'pay_sample_002',
        type: 'purchase',
        creditsDelta: 50,
        balanceBefore: 0,
        balanceAfter: 50,
        reason: 'Purchase Pack Premium - 50 créditos',
        createdAt: new Date('2025-01-22T08:05:00Z')
      }
    ];

    for (const transactionData of sampleTransactions) {
      const transaction = new CreditTransaction(transactionData);
      await transaction.save();
      console.log(`  ✅ Created credit transaction: ${transaction.transactionId}`);
    }

    // Create sample operations
    console.log('⚙️ Creating sample operations...');
    const sampleOperations = [
      {
        jobId: 'job_sample_001',
        deviceId: 'ECUBRIDGE-0002',
        packageId: 'remap_sport_v1',
        type: 'flash',
        operatorName: 'Taller Automotriz ABC',
        startedAt: new Date('2025-01-20T15:00:00Z'),
        finishedAt: new Date('2025-01-20T15:15:00Z'),
        status: 'success',
        backupSha: 'backup_sha_sample_001',
        flashedSha: 'flashed_sha_sample_001',
        logsPath: '/logs/job_sample_001.log',
        createdAt: new Date('2025-01-20T15:00:00Z')
      },
      {
        jobId: 'job_sample_002',
        deviceId: 'ECUBRIDGE-0005',
        packageId: 'stage1_performance_v2',
        type: 'flash',
        operatorName: 'Taller Deportivo XYZ',
        startedAt: new Date('2025-01-22T10:30:00Z'),
        finishedAt: new Date('2025-01-22T10:45:00Z'),
        status: 'success',
        backupSha: 'backup_sha_sample_002',
        flashedSha: 'flashed_sha_sample_002',
        logsPath: '/logs/job_sample_002.log',
        createdAt: new Date('2025-01-22T10:30:00Z')
      },
      {
        jobId: 'job_sample_003',
        deviceId: 'ECUBRIDGE-0004',
        packageId: 'remap_eco_v1',
        type: 'flash',
        operatorName: 'Taller Ecológico DEF',
        startedAt: new Date('2025-01-18T09:15:00Z'),
        finishedAt: new Date('2025-01-18T09:20:00Z'),
        status: 'failed',
        backupSha: 'backup_sha_sample_003',
        flashedSha: null,
        logsPath: '/logs/job_sample_003.log',
        errorMessage: 'Connection lost during flash process',
        createdAt: new Date('2025-01-18T09:15:00Z')
      }
    ];

    for (const operationData of sampleOperations) {
      const operation = new Operation(operationData);
      await operation.save();
      console.log(`  ✅ Created operation: ${operation.jobId}`);
    }

    // Update device credits based on transactions
    console.log('🔄 Updating device credits...');
    const devices = await Device.find({});
    for (const device of devices) {
      const transactions = await CreditTransaction.find({ deviceId: device.deviceId });
      let totalCredits = 10; // Initial credits
      
      for (const transaction of transactions) {
        totalCredits += transaction.creditsDelta;
      }
      
      device.credits = totalCredits;
      await device.save();
      console.log(`  ✅ Updated credits for ${device.deviceId}: ${totalCredits}`);
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`  📱 Devices: ${devicesData.length}`);
    console.log(`  💰 Credit Packages: ${creditPackagesData.length}`);
    console.log(`  🔧 Firmware Packages: ${firmwarePackagesData.length}`);
    console.log(`  💳 Payments: ${samplePayments.length}`);
    console.log(`  📊 Credit Transactions: ${sampleTransactions.length}`);
    console.log(`  ⚙️ Operations: ${sampleOperations.length}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
