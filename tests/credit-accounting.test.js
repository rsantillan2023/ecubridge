const mongoose = require('mongoose');
const { Device } = require('../backend/src/models/Device');
const { CreditTransaction } = require('../backend/src/models/CreditTransaction');

describe('Credit Accounting Tests', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ecubridge_test');
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Device.deleteMany({});
    await CreditTransaction.deleteMany({});
  });

  describe('Credit Reservation', () => {
    it('should reserve credits successfully', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      await Device.reserveCredits('ECUBRIDGE-0001', 10);

      const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
      expect(updatedDevice.reservedCredits).toBe(10);
      expect(updatedDevice.credits).toBe(50);
    });

    it('should fail to reserve credits when insufficient balance', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 5,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      await expect(Device.reserveCredits('ECUBRIDGE-0001', 10))
        .rejects.toThrow('Insufficient credits');
    });

    it('should handle concurrent credit reservations', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 100,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      // Simulate concurrent reservations
      const promises = [
        Device.reserveCredits('ECUBRIDGE-0001', 20),
        Device.reserveCredits('ECUBRIDGE-0001', 30),
        Device.reserveCredits('ECUBRIDGE-0001', 25)
      ];

      await Promise.all(promises);

      const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
      expect(updatedDevice.reservedCredits).toBe(75);
    });
  });

  describe('Credit Release', () => {
    it('should release credits successfully', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 20,
        provisionToken: 'test_token'
      });
      await device.save();

      await Device.releaseCredits('ECUBRIDGE-0001', 10);

      const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
      expect(updatedDevice.reservedCredits).toBe(10);
      expect(updatedDevice.credits).toBe(50);
    });

    it('should not allow negative reserved credits', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 5,
        provisionToken: 'test_token'
      });
      await device.save();

      await Device.releaseCredits('ECUBRIDGE-0001', 10);

      const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
      expect(updatedDevice.reservedCredits).toBe(0); // Should not go negative
    });
  });

  describe('Credit Commit', () => {
    it('should commit credits successfully', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 20,
        provisionToken: 'test_token'
      });
      await device.save();

      await Device.commitCredits('ECUBRIDGE-0001', 15);

      const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
      expect(updatedDevice.credits).toBe(35); // 50 - 15
      expect(updatedDevice.reservedCredits).toBe(5); // 20 - 15
      expect(updatedDevice.metadata.totalOperations).toBe(1);
    });

    it('should fail to commit more credits than reserved', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 10,
        provisionToken: 'test_token'
      });
      await device.save();

      await expect(Device.commitCredits('ECUBRIDGE-0001', 15))
        .rejects.toThrow('Insufficient reserved credits');
    });
  });

  describe('Credit Transactions', () => {
    it('should create credit transaction for purchase', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 10,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      const transaction = new CreditTransaction({
        transactionId: 'tx_test_123',
        deviceId: 'ECUBRIDGE-0001',
        paymentId: 'pay_test_123',
        type: 'purchase',
        creditsDelta: 20,
        balanceBefore: 10,
        balanceAfter: 30,
        reason: 'Purchase Pack 20 credits'
      });
      await transaction.save();

      const savedTransaction = await CreditTransaction.findOne({ transactionId: 'tx_test_123' });
      expect(savedTransaction).toBeTruthy();
      expect(savedTransaction.type).toBe('purchase');
      expect(savedTransaction.creditsDelta).toBe(20);
    });

    it('should create credit transaction for charge', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      const transaction = new CreditTransaction({
        transactionId: 'tx_test_456',
        deviceId: 'ECUBRIDGE-0001',
        type: 'charge',
        creditsDelta: -10,
        balanceBefore: 50,
        balanceAfter: 40,
        reason: 'Firmware operation charge'
      });
      await transaction.save();

      const savedTransaction = await CreditTransaction.findOne({ transactionId: 'tx_test_456' });
      expect(savedTransaction).toBeTruthy();
      expect(savedTransaction.type).toBe('charge');
      expect(savedTransaction.creditsDelta).toBe(-10);
    });
  });

  describe('Atomic Operations', () => {
    it('should handle rollback on error', async () => {
      const device = new Device({
        deviceId: 'ECUBRIDGE-0001',
        serialNumber: 'SN0001',
        productionDate: new Date(),
        factorySite: 'Factory A',
        manufacturerEmail: 'test@test.com',
        status: 'available',
        credits: 50,
        reservedCredits: 0,
        provisionToken: 'test_token'
      });
      await device.save();

      const session = await mongoose.startSession();
      
      try {
        await session.withTransaction(async () => {
          // Reserve credits
          const device = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' }).session(session);
          device.reservedCredits += 20;
          await device.save({ session });
          
          // Simulate error
          throw new Error('Simulated error');
        });
      } catch (error) {
        // Transaction should be rolled back
        const updatedDevice = await Device.findOne({ deviceId: 'ECUBRIDGE-0001' });
        expect(updatedDevice.reservedCredits).toBe(0); // Should remain unchanged
      } finally {
        await session.endSession();
      }
    });
  });
});
