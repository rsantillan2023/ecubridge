const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

const router = express.Router();

// Import models
const Device = require('../models/Device');
const PaymentModel = require('../models/Payment');
const CreditTransaction = require('../models/CreditTransaction');
const CreditPackage = require('../models/CreditPackage');

// Import middleware
const { authenticateAdmin } = require('../middleware/auth');
const { validatePayment } = require('../middleware/validation');

// Initialize MercadoPago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
  options: { timeout: 5000 }
});

const preference = new Preference(client);
const payment = new Payment(client);

// POST /api/payments/create
router.post('/create', validatePayment, async (req, res) => {
  try {
    const { deviceId, packageId } = req.body;

    // Verify device exists
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found'
      });
    }

    // Get credit package
    const creditPackage = await CreditPackage.findOne({ 
      packageId, 
      active: true 
    });
    if (!creditPackage) {
      return res.status(404).json({
        error: 'PACKAGE_NOT_FOUND',
        message: 'Credit package not found or inactive'
      });
    }

    // Generate unique payment ID
    const paymentId = `pay_${crypto.randomUUID()}`;
    const idempotencyKey = crypto.randomUUID();

    // Create payment record
    const paymentRecord = new PaymentModel({
      paymentId,
      preferenceId: '', // Will be set after MercadoPago response
      deviceId,
      packageId,
      price: creditPackage.price,
      currency: creditPackage.currency,
      credits: creditPackage.credits,
      idempotencyKey
    });

    await paymentRecord.save();

    // Create MercadoPago preference
    const preferenceData = {
      items: [
        {
          title: creditPackage.name,
          quantity: 1,
          unit_price: creditPackage.price,
          currency_id: creditPackage.currency
        }
      ],
      metadata: {
        device_id: deviceId,
        package_id: packageId,
        credits: creditPackage.credits.toString(),
        payment_id: paymentId
      },
      external_reference: paymentId,
      notification_url: `${process.env.API_BASE_URL}/api/payments/webhook`,
      back_urls: {
        success: `${process.env.FRONTEND_URL}/payment/success`,
        failure: `${process.env.FRONTEND_URL}/payment/failure`,
        pending: `${process.env.FRONTEND_URL}/payment/pending`
      },
      auto_return: 'approved'
    };

    const mpPreference = await preference.create({ body: preferenceData });

    // Update payment record with preference ID
    paymentRecord.preferenceId = mpPreference.id;
    await paymentRecord.save();

    res.status(201).json({
      paymentId,
      checkoutUrl: mpPreference.init_point,
      preferenceId: mpPreference.id,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
    });

  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({
      error: 'PAYMENT_CREATION_FAILED',
      message: 'Failed to create payment'
    });
  }
});

// POST /api/payments/webhook
router.post('/webhook', async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    // Verify MercadoPago signature
    const signature = req.headers['x-signature'];
    const payload = JSON.stringify(req.body);
    
    if (!verifyMercadoPagoSignature(payload, signature)) {
      return res.status(401).json({ 
        error: 'INVALID_SIGNATURE',
        message: 'Invalid webhook signature' 
      });
    }

    const webhookData = req.body;
    
    // Only process payment notifications
    if (webhookData.type !== 'payment') {
      return res.status(200).json({ 
        status: 'ignored', 
        reason: 'Not a payment notification' 
      });
    }

    const mpPaymentId = webhookData.data.id;
    
    // Get payment details from MercadoPago
    const mpPayment = await payment.get({ id: mpPaymentId });
    
    // Check if payment is approved/confirmed
    if (!['approved', 'authorized'].includes(mpPayment.status)) {
      return res.status(200).json({ 
        status: 'ignored', 
        reason: 'Payment not approved' 
      });
    }

    // Extract device info from payment metadata
    const deviceId = mpPayment.metadata?.device_id;
    const packageId = mpPayment.metadata?.package_id;
    const paymentId = mpPayment.metadata?.payment_id;
    
    if (!deviceId || !packageId || !paymentId) {
      return res.status(400).json({ 
        error: 'INVALID_METADATA',
        message: 'Missing required metadata in payment' 
      });
    }

    // Start transaction
    await session.withTransaction(async () => {
      // Check if payment already processed (idempotency)
      const existingPayment = await PaymentModel.findOne({ 
        mpPaymentId: mpPaymentId,
        status: 'confirmed'
      }).session(session);

      if (existingPayment) {
        console.log(`Payment ${mpPaymentId} already processed`);
        return;
      }

      // Find payment record
      const paymentRecord = await PaymentModel.findOne({ 
        paymentId: paymentId 
      }).session(session);

      if (!paymentRecord) {
        throw new Error(`Payment record ${paymentId} not found`);
      }

      // Update payment status
      paymentRecord.status = 'confirmed';
      paymentRecord.mpPaymentId = mpPaymentId;
      paymentRecord.webhookData = webhookData;
      paymentRecord.confirmedAt = new Date();
      await paymentRecord.save({ session });

      // Find device
      const device = await Device.findOne({ deviceId: deviceId }).session(session);
      if (!device) {
        throw new Error(`Device ${deviceId} not found`);
      }

      // Get current balance
      const balanceBefore = device.credits;
      const creditsToAdd = paymentRecord.credits;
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
        paymentId: paymentRecord.paymentId,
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
    
    console.error('Error log:', errorLog);
    
    res.status(500).json({ 
      error: 'WEBHOOK_PROCESSING_FAILED',
      message: 'Payment processing failed'
    });
  } finally {
    await session.endSession();
  }
});

// GET /api/payments/status/:paymentId
router.get('/status/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await PaymentModel.findByPaymentId(paymentId);
    if (!payment) {
      return res.status(404).json({
        error: 'PAYMENT_NOT_FOUND',
        message: 'Payment not found'
      });
    }

    res.json({
      paymentId: payment.paymentId,
      status: payment.status,
      deviceId: payment.deviceId,
      credits: payment.credits,
      price: payment.price,
      currency: payment.currency,
      createdAt: payment.createdAt,
      confirmedAt: payment.confirmedAt,
      isExpired: payment.isExpired
    });

  } catch (error) {
    console.error('Payment status error:', error);
    res.status(500).json({
      error: 'PAYMENT_STATUS_FAILED',
      message: 'Failed to get payment status'
    });
  }
});

// GET /api/payments/device/:deviceId
router.get('/device/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const payments = await PaymentModel.find({ deviceId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-webhookData -idempotencyKey');

    const total = await PaymentModel.countDocuments({ deviceId });

    res.json({
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Device payments error:', error);
    res.status(500).json({
      error: 'DEVICE_PAYMENTS_FAILED',
      message: 'Failed to get device payments'
    });
  }
});

// Helper function to verify MercadoPago signature
function verifyMercadoPagoSignature(payload, signature) {
  if (!process.env.MERCADOPAGO_WEBHOOK_SECRET) {
    console.warn('MERCADOPAGO_WEBHOOK_SECRET not set, skipping signature verification');
    return true;
  }
  
  const expectedSignature = crypto
    .createHmac('sha256', process.env.MERCADOPAGO_WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}

module.exports = router;
