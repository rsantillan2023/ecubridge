const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../backend/src/app');

describe('MercadoPago Webhook Tests', () => {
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
    await mongoose.connection.db.collection('payments').deleteMany({});
    await mongoose.connection.db.collection('credittransactions').deleteMany({});
  });

  describe('POST /api/payments/webhook', () => {
    it('should process approved payment successfully', async () => {
      // Setup test data
      const device = await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        status: 'available',
        credits: 10,
        reservedCredits: 0,
        provisionToken: 'test_token',
        createdAt: new Date()
      });

      const payment = await mongoose.connection.db.collection('payments').insertOne({
        paymentId: 'pay_test_123',
        deviceId: 'ECUBRIDGE-0001',
        packageId: 'pkg_basic_10',
        price: 4990,
        currency: 'ARS',
        credits: 10,
        status: 'pending',
        idempotencyKey: 'idem_test_123',
        createdAt: new Date()
      });

      // Mock webhook payload
      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'payment',
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      // Mock MercadoPago API response
      const mockMpPayment = {
        id: 123456789,
        status: 'approved',
        transaction_amount: 4990,
        currency_id: 'ARS',
        preference_id: 'pref_test_123',
        metadata: {
          device_id: 'ECUBRIDGE-0001',
          package_id: 'pkg_basic_10',
          credits: '10',
          payment_id: 'pay_test_123'
        }
      };

      // Mock axios call to MercadoPago
      const axios = require('axios');
      jest.spyOn(axios, 'get').mockResolvedValue({ data: mockMpPayment });

      // Make request
      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(200);

      expect(response.body.status).toBe('processed');

      // Verify payment was updated
      const updatedPayment = await mongoose.connection.db.collection('payments').findOne({
        paymentId: 'pay_test_123'
      });
      expect(updatedPayment.status).toBe('confirmed');
      expect(updatedPayment.mpPaymentId).toBe('123456789');

      // Verify device credits were updated
      const updatedDevice = await mongoose.connection.db.collection('devices').findOne({
        deviceId: 'ECUBRIDGE-0001'
      });
      expect(updatedDevice.credits).toBe(20); // 10 + 10
      expect(updatedDevice.status).toBe('en_cliente');

      // Verify credit transaction was created
      const creditTransaction = await mongoose.connection.db.collection('credittransactions').findOne({
        deviceId: 'ECUBRIDGE-0001'
      });
      expect(creditTransaction).toBeTruthy();
      expect(creditTransaction.type).toBe('purchase');
      expect(creditTransaction.creditsDelta).toBe(10);
    });

    it('should handle idempotency - not process same payment twice', async () => {
      // Setup test data
      const device = await mongoose.connection.db.collection('devices').insertOne({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        status: 'available',
        credits: 10,
        reservedCredits: 0,
        provisionToken: 'test_token',
        createdAt: new Date()
      });

      const payment = await mongoose.connection.db.collection('payments').insertOne({
        paymentId: 'pay_test_123',
        deviceId: 'ECUBRIDGE-0001',
        packageId: 'pkg_basic_10',
        price: 4990,
        currency: 'ARS',
        credits: 10,
        status: 'confirmed', // Already confirmed
        mpPaymentId: '123456789',
        idempotencyKey: 'idem_test_123',
        createdAt: new Date()
      });

      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'payment',
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      // Make request
      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(200);

      expect(response.body.status).toBe('processed');

      // Verify device credits were NOT updated again
      const updatedDevice = await mongoose.connection.db.collection('devices').findOne({
        deviceId: 'ECUBRIDGE-0001'
      });
      expect(updatedDevice.credits).toBe(10); // Should remain unchanged
    });

    it('should ignore non-payment notifications', async () => {
      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'subscription', // Not a payment
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(200);

      expect(response.body.status).toBe('ignored');
      expect(response.body.reason).toBe('Not a payment notification');
    });

    it('should ignore non-approved payments', async () => {
      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'payment',
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      // Mock non-approved payment
      const mockMpPayment = {
        id: 123456789,
        status: 'pending', // Not approved
        transaction_amount: 4990,
        currency_id: 'ARS'
      };

      const axios = require('axios');
      jest.spyOn(axios, 'get').mockResolvedValue({ data: mockMpPayment });

      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(200);

      expect(response.body.status).toBe('ignored');
      expect(response.body.reason).toBe('Payment not approved');
    });

    it('should handle missing metadata gracefully', async () => {
      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'payment',
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      // Mock payment without required metadata
      const mockMpPayment = {
        id: 123456789,
        status: 'approved',
        transaction_amount: 4990,
        currency_id: 'ARS',
        metadata: {} // Missing required fields
      };

      const axios = require('axios');
      jest.spyOn(axios, 'get').mockResolvedValue({ data: mockMpPayment });

      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(400);

      expect(response.body.error).toBe('INVALID_METADATA');
    });

    it('should handle device not found error', async () => {
      const webhookPayload = {
        id: 123456789,
        live_mode: true,
        type: 'payment',
        date_created: new Date().toISOString(),
        data: {
          id: '123456789'
        }
      };

      // Mock payment with non-existent device
      const mockMpPayment = {
        id: 123456789,
        status: 'approved',
        transaction_amount: 4990,
        currency_id: 'ARS',
        metadata: {
          device_id: 'ECUBRIDGE-9999', // Non-existent device
          package_id: 'pkg_basic_10',
          credits: '10',
          payment_id: 'pay_test_123'
        }
      };

      const axios = require('axios');
      jest.spyOn(axios, 'get').mockResolvedValue({ data: mockMpPayment });

      const response = await request(app)
        .post('/api/payments/webhook')
        .send(webhookPayload)
        .expect(500);

      expect(response.body.error).toBe('WEBHOOK_PROCESSING_FAILED');
    });
  });
});
