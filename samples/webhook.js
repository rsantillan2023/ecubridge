const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const axios = require('axios');

const app = express();
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecubridge', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Schemas
const DeviceSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true },
  serialNumber: { type: String, required: true },
  productionDate: { type: Date, required: true },
  factorySite: { type: String, required: true },
  manufacturerEmail: { type: String, required: true },
  status: { type: String, enum: ['available', 'en_cliente', 'maintenance'], default: 'available' },
  credits: { type: Number, default: 10 },
  reservedCredits: { type: Number, default: 0 },
  provisionToken: { type: String, required: true },
  assignedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const PaymentSchema = new mongoose.Schema({
  paymentId: { type: String, required: true, unique: true },
  preferenceId: { type: String, required: true },
  deviceId: { type: String, required: true },
  packageId: { type: String, required: true },
  price: { type: Number, required: true },
  currency: { type: String, required: true },
  credits: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'failed', 'cancelled'], default: 'pending' },
  mpPaymentId: { type: String, default: null },
  idempotencyKey: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  confirmedAt: { type: Date, default: null }
});

const CreditTransactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true },
  deviceId: { type: String, required: true },
  paymentId: { type: String, default: null },
  type: { type: String, enum: ['purchase', 'charge', 'refund'], required: true },
  creditsDelta: { type: Number, required: true },
  balanceBefore: { type: Number, required: true },
  balanceAfter: { type: Number, required: true },
  reason: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Device = mongoose.model('Device', DeviceSchema);
const Payment = mongoose.model('Payment', PaymentSchema);
const CreditTransaction = mongoose.model('CreditTransaction', CreditTransactionSchema);

// MercadoPago webhook signature verification
function verifyMercadoPagoSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}

// Generate idempotency key
function generateIdempotencyKey(mpPaymentId, deviceId) {
  return crypto
    .createHash('sha256')
    .update(`${mpPaymentId}-${deviceId}-${Date.now()}`)
    .digest('hex');
}

// Webhook endpoint with idempotency and atomic transactions
app.post('/api/payments/webhook', async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    // Verify MercadoPago signature
    const signature = req.headers['x-signature'];
    const payload = JSON.stringify(req.body);
    
    if (!verifyMercadoPagoSignature(payload, signature, process.env.MERCADOPAGO_WEBHOOK_SECRET)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const webhookData = req.body;
    
    // Only process payment notifications
    if (webhookData.type !== 'payment') {
      return res.status(200).json({ status: 'ignored', reason: 'Not a payment notification' });
    }

    const mpPaymentId = webhookData.data.id;
    
    // Get payment details from MercadoPago
    const mpPayment = await axios.get(
      `https://api.mercadopago.com/v1/payments/${mpPaymentId}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const paymentData = mpPayment.data;
    
    // Check if payment is approved/confirmed
    if (!['approved', 'authorized'].includes(paymentData.status)) {
      return res.status(200).json({ status: 'ignored', reason: 'Payment not approved' });
    }

    // Extract device info from payment metadata
    const deviceId = paymentData.metadata?.device_id;
    const packageId = paymentData.metadata?.package_id;
    
    if (!deviceId || !packageId) {
      return res.status(400).json({ error: 'Missing device_id or package_id in metadata' });
    }

    // Generate idempotency key
    const idempotencyKey = generateIdempotencyKey(mpPaymentId, deviceId);

    // Start transaction
    await session.withTransaction(async () => {
      // Check if payment already processed (idempotency)
      const existingPayment = await Payment.findOne({ 
        mpPaymentId: mpPaymentId,
        status: 'confirmed'
      }).session(session);

      if (existingPayment) {
        console.log(`Payment ${mpPaymentId} already processed`);
        return;
      }

      // Find or create payment record
      let payment = await Payment.findOne({ 
        mpPaymentId: mpPaymentId 
      }).session(session);

      if (!payment) {
        // Create new payment record
        payment = new Payment({
          paymentId: `pay_${crypto.randomUUID()}`,
          preferenceId: paymentData.preference_id,
          deviceId: deviceId,
          packageId: packageId,
          price: paymentData.transaction_amount,
          currency: paymentData.currency_id,
          credits: paymentData.metadata?.credits || 10,
          status: 'pending',
          mpPaymentId: mpPaymentId,
          idempotencyKey: idempotencyKey
        });
        await payment.save({ session });
      }

      // Update payment status
      payment.status = 'confirmed';
      payment.confirmedAt = new Date();
      await payment.save({ session });

      // Find device
      const device = await Device.findOne({ deviceId: deviceId }).session(session);
      if (!device) {
        throw new Error(`Device ${deviceId} not found`);
      }

      // Get current balance
      const balanceBefore = device.credits;
      const creditsToAdd = payment.credits;
      const balanceAfter = balanceBefore + creditsToAdd;

      // Update device credits atomically
      device.credits = balanceAfter;
      
      // Set device status to "en_cliente" if it was "available"
      if (device.status === 'available') {
        device.status = 'en_cliente';
        device.assignedAt = new Date();
      }
      
      device.updatedAt = new Date();
      await device.save({ session });

      // Create credit transaction record
      const creditTransaction = new CreditTransaction({
        transactionId: `tx_${crypto.randomUUID()}`,
        deviceId: deviceId,
        paymentId: payment.paymentId,
        type: 'purchase',
        creditsDelta: creditsToAdd,
        balanceBefore: balanceBefore,
        balanceAfter: balanceAfter,
        reason: `Compra ${packageId} - Payment ${mpPaymentId}`
      });
      await creditTransaction.save({ session });

      console.log(`Payment ${mpPaymentId} processed successfully for device ${deviceId}`);
      console.log(`Credits added: ${creditsToAdd}, New balance: ${balanceAfter}`);
    });

    res.status(200).json({ 
      status: 'processed',
      message: 'Payment processed successfully'
    });

  } catch (error) {
    console.error('Webhook processing error:', error);
    
    // Log error for manual reconciliation
    const errorLog = {
      timestamp: new Date(),
      error: error.message,
      webhookData: req.body,
      stack: error.stack
    };
    
    // In production, save to error log collection
    console.error('Error log:', errorLog);
    
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Payment processing failed'
    });
  } finally {
    await session.endSession();
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ECUBridge webhook server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
