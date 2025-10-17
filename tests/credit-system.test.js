const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../backend/src/app');

describe('Credit System Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ecubridge_test');
  });

  afterAll(async () => {
    // Clean up
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear collections before each test
    await mongoose.connection.db.collection('devices').deleteMany({});
    await mongoose.connection.db.collection('creditpackages').deleteMany({});
    await mongoose.connection.db.collection('payments').deleteMany({});
    await mongoose.connection.db.collection('credittransactions').deleteMany({});
  });

  describe('Credit Packages', () => {
    it('should get active credit packages', async () => {
      // Setup test data
      await mongoose.connection.db.collection('creditpackages').insertOne({
        packageId: 'pkg_test_10',
        name: 'Test Package',
        price: 4990,
        currency: 'ARS',
        credits: 10,
        active: true,
        createdAt: new Date()
      });

      const response = await request(app)
        .get('/api/credits/packages')
        .expect(200);

      expect(response.body.packages).toHaveLength(1);
      expect(response.body.packages[0].packageId).toBe('pkg_test_10');
      expect(response.body.packages[0].credits).toBe(10);
    });

    it('should filter inactive packages', async () => {
      // Setup test data
      await mongoose.connection.db.collection('creditpackages').insertMany([
        {
          packageId: 'pkg_active',
          name: 'Active Package',
          price: 4990,
          currency: 'ARS',
          credits: 10,
          active: true,
          createdAt: new Date()
        },
        {
          packageId: 'pkg_inactive',
          name: 'Inactive Package',
          price: 2990,
          currency: 'ARS',
          credits: 5,
          active: false,
          createdAt: new Date()
        }
      ]);

      const response = await request(app)
        .get('/api/credits/packages')
        .expect(200);

      expect(response.body.packages).toHaveLength(1);
      expect(response.body.packages[0].packageId).toBe('pkg_active');
    });
  });

  describe('Device Credits', () => {
    it('should get device credits and transactions', async () => {
      // Setup test data
      const device = await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 25,
        reservedCredits: 5,
        status: 'en_cliente',
        createdAt: new Date()
      });

      await mongoose.connection.db.collection('credittransactions').insertMany([
        {
          transactionId: 'tx_001',
          deviceId: 'ECUBRIDGE-0001',
          type: 'purchase',
          creditsDelta: 20,
          balanceBefore: 5,
          balanceAfter: 25,
          reason: 'Purchase Pack 20',
          createdAt: new Date()
        },
        {
          transactionId: 'tx_002',
          deviceId: 'ECUBRIDGE-0001',
          type: 'charge',
          creditsDelta: -5,
          balanceBefore: 25,
          balanceAfter: 20,
          reason: 'Operation charge',
          createdAt: new Date()
        }
      ]);

      const response = await request(app)
        .get('/api/credits/device/ECUBRIDGE-0001')
        .expect(200);

      expect(response.body.deviceId).toBe('ECUBRIDGE-0001');
      expect(response.body.credits).toBe(25);
      expect(response.body.reservedCredits).toBe(5);
      expect(response.body.availableCredits).toBe(20);
      expect(response.body.transactions).toHaveLength(2);
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request(app)
        .get('/api/credits/device/ECUBRIDGE-9999')
        .expect(404);

      expect(response.body.error).toBe('DEVICE_NOT_FOUND');
    });
  });

  describe('Payment Creation', () => {
    it('should create payment successfully', async () => {
      // Setup test data
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 10,
        status: 'available',
        createdAt: new Date()
      });

      await mongoose.connection.db.collection('creditpackages').insertOne({
        packageId: 'pkg_test_10',
        name: 'Test Package',
        price: 4990,
        currency: 'ARS',
        credits: 10,
        active: true,
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/payments/create')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          packageId: 'pkg_test_10'
        })
        .expect(201);

      expect(response.body.paymentId).toBeDefined();
      expect(response.body.checkoutUrl).toBeDefined();
      expect(response.body.preferenceId).toBeDefined();
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request(app)
        .post('/api/credits/payments/create')
        .send({
          deviceId: 'ECUBRIDGE-9999',
          packageId: 'pkg_test_10'
        })
        .expect(404);

      expect(response.body.error).toBe('DEVICE_NOT_FOUND');
    });

    it('should return 404 for non-existent package', async () => {
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 10,
        status: 'available',
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/payments/create')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          packageId: 'pkg_nonexistent'
        })
        .expect(404);

      expect(response.body.error).toBe('PACKAGE_NOT_FOUND');
    });
  });

  describe('Credit Reservation', () => {
    it('should reserve credits successfully', async () => {
      // Setup test data
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 20,
        reservedCredits: 0,
        status: 'en_cliente',
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/reserve')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          credits: 10
        })
        .expect(200);

      expect(response.body.deviceId).toBe('ECUBRIDGE-0001');
      expect(response.body.reservedCredits).toBe(10);
      expect(response.body.availableCredits).toBe(10);
    });

    it('should fail to reserve credits when insufficient balance', async () => {
      // Setup test data
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 5,
        reservedCredits: 0,
        status: 'en_cliente',
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/reserve')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          credits: 10
        })
        .expect(402);

      expect(response.body.error).toBe('INSUFFICIENT_CREDITS');
      expect(response.body.availableCredits).toBe(5);
      expect(response.body.requestedCredits).toBe(10);
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request(app)
        .post('/api/credits/reserve')
        .send({
          deviceId: 'ECUBRIDGE-9999',
          credits: 10
        })
        .expect(404);

      expect(response.body.error).toBe('DEVICE_NOT_FOUND');
    });
  });

  describe('Credit Commit', () => {
    it('should commit credits successfully', async () => {
      // Setup test data
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 20,
        reservedCredits: 10,
        status: 'en_cliente',
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/commit')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          credits: 5,
          operationId: 'op_001'
        })
        .expect(200);

      expect(response.body.deviceId).toBe('ECUBRIDGE-0001');
      expect(response.body.committedCredits).toBe(5);
      expect(response.body.transactionId).toBeDefined();
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request(app)
        .post('/api/credits/commit')
        .send({
          deviceId: 'ECUBRIDGE-9999',
          credits: 5,
          operationId: 'op_001'
        })
        .expect(404);

      expect(response.body.error).toBe('DEVICE_NOT_FOUND');
    });
  });

  describe('Credit Release', () => {
    it('should release credits successfully', async () => {
      // Setup test data
      await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        credits: 20,
        reservedCredits: 10,
        status: 'en_cliente',
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/credits/release')
        .send({
          deviceId: 'ECUBRIDGE-0001',
          credits: 5
        })
        .expect(200);

      expect(response.body.deviceId).toBe('ECUBRIDGE-0001');
      expect(response.body.releasedCredits).toBe(5);
      expect(response.body.availableCredits).toBe(15);
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request(app)
        .post('/api/credits/release')
        .send({
          deviceId: 'ECUBRIDGE-9999',
          credits: 5
        })
        .expect(404);

      expect(response.body.error).toBe('DEVICE_NOT_FOUND');
    });
  });

  describe('Payment Status', () => {
    it('should get payment status', async () => {
      // Setup test data
      await mongoose.connection.db.collection('payments').insertOne({
        paymentId: 'pay_test_001',
        deviceId: 'ECUBRIDGE-0001',
        packageId: 'pkg_test_10',
        price: 4990,
        currency: 'ARS',
        credits: 10,
        status: 'confirmed',
        createdAt: new Date(),
        confirmedAt: new Date()
      });

      const response = await request(app)
        .get('/api/credits/payments/status/pay_test_001')
        .expect(200);

      expect(response.body.paymentId).toBe('pay_test_001');
      expect(response.body.status).toBe('confirmed');
      expect(response.body.deviceId).toBe('ECUBRIDGE-0001');
      expect(response.body.credits).toBe(10);
    });

    it('should return 404 for non-existent payment', async () => {
      const response = await request(app)
        .get('/api/credits/payments/status/pay_nonexistent')
        .expect(404);

      expect(response.body.error).toBe('PAYMENT_NOT_FOUND');
    });
  });
});
