const express = require('express');
const crypto = require('crypto');
const { MercadoPagoConfig, Preference } = require('mercadopago');

const router = express.Router();

// Import models
const Device = require('../models/Device');
const CreditPackage = require('../models/CreditPackage');
const Payment = require('../models/Payment');
const CreditTransaction = require('../models/CreditTransaction');

// Initialize MercadoPago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
  options: { timeout: 5000 }
});

const preference = new Preference(client);

// GET /api/credit-packages
router.get('/packages', async (req, res) => {
  try {
    const packages = await CreditPackage.findActive();
    
    res.json({
      packages: packages.map(pkg => pkg.getSummary()),
      total: packages.length
    });
  } catch (error) {
    console.error('Get credit packages error:', error);
    res.status(500).json({
      error: 'PACKAGES_FETCH_FAILED',
      message: 'Failed to fetch credit packages'
    });
  }
});

// GET /api/credits/device/:deviceId
router.get('/device/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    // Get device info
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found'
      });
    }

    // Get recent transactions
    const transactions = await CreditTransaction.findByDevice(deviceId, 10);
    
    res.json({
      deviceId: device.deviceId,
      credits: device.credits,
      reservedCredits: device.reservedCredits,
      availableCredits: device.credits - device.reservedCredits,
      status: device.status,
      assignedAt: device.assignedAt,
      transactions: transactions.map(tx => tx.getSummary())
    });
  } catch (error) {
    console.error('Get device credits error:', error);
    res.status(500).json({
      error: 'CREDITS_FETCH_FAILED',
      message: 'Failed to fetch device credits'
    });
  }
});

// POST /api/credits/payments/create
router.post('/payments/create', async (req, res) => {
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
    const paymentRecord = new Payment({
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
      notification_url: `${process.env.API_BASE_URL}/api/credits/payments/webhook`,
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

// GET /api/credits/payments/status/:paymentId
router.get('/payments/status/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await Payment.findByPaymentId(paymentId);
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

// POST /api/credits/payments/webhook
router.post('/payments/webhook', async (req, res) => {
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
      return res.status(200).json({ 
        status: 'ignored', 
        reason: 'Payment not approved' 
      });
    }

    // Extract device info from payment metadata
    const deviceId = paymentData.metadata?.device_id;
    const packageId = paymentData.metadata?.package_id;
    const paymentId = paymentData.metadata?.payment_id;
    
    if (!deviceId || !packageId || !paymentId) {
      return res.status(400).json({ 
        error: 'INVALID_METADATA',
        message: 'Missing required metadata in payment' 
      });
    }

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

      // Find payment record
      const paymentRecord = await Payment.findOne({ 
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

// POST /api/credits/reserve
router.post('/reserve', async (req, res) => {
  try {
    const { deviceId, credits } = req.body;

    // Verify device exists
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found'
      });
    }

    // Check if device has enough credits
    if (device.credits - device.reservedCredits < credits) {
      return res.status(402).json({
        error: 'INSUFFICIENT_CREDITS',
        message: 'Device does not have enough credits',
        availableCredits: device.credits - device.reservedCredits,
        requestedCredits: credits
      });
    }

    // Reserve credits
    await Device.reserveCredits(deviceId, credits);

    res.json({
      deviceId,
      reservedCredits: credits,
      availableCredits: device.credits - device.reservedCredits - credits,
      message: 'Credits reserved successfully'
    });

  } catch (error) {
    console.error('Reserve credits error:', error);
    res.status(500).json({
      error: 'RESERVE_CREDITS_FAILED',
      message: 'Failed to reserve credits'
    });
  }
});

// POST /api/credits/commit
router.post('/commit', async (req, res) => {
  try {
    const { deviceId, credits, operationId } = req.body;

    // Verify device exists
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found'
      });
    }

    // Commit credits (convert reserved to actual charge)
    await Device.commitCredits(deviceId, credits);

    // Create credit transaction
    const transaction = new CreditTransaction({
      transactionId: `tx_${crypto.randomUUID()}`,
      deviceId: deviceId,
      type: 'charge',
      creditsDelta: -credits,
      balanceBefore: device.credits + credits,
      balanceAfter: device.credits,
      reason: `Operation ${operationId} - Firmware charge`,
      metadata: {
        operationId: operationId
      }
    });
    await transaction.save();

    res.json({
      deviceId,
      committedCredits: credits,
      newBalance: device.credits,
      transactionId: transaction.transactionId,
      message: 'Credits committed successfully'
    });

  } catch (error) {
    console.error('Commit credits error:', error);
    res.status(500).json({
      error: 'COMMIT_CREDITS_FAILED',
      message: 'Failed to commit credits'
    });
  }
});

// POST /api/credits/release
router.post('/release', async (req, res) => {
  try {
    const { deviceId, credits } = req.body;

    // Verify device exists
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({
        error: 'DEVICE_NOT_FOUND',
        message: 'Device not found'
      });
    }

    // Release credits
    await Device.releaseCredits(deviceId, credits);

    res.json({
      deviceId,
      releasedCredits: credits,
      availableCredits: device.credits - device.reservedCredits,
      message: 'Credits released successfully'
    });

  } catch (error) {
    console.error('Release credits error:', error);
    res.status(500).json({
      error: 'RELEASE_CREDITS_FAILED',
      message: 'Failed to release credits'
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
