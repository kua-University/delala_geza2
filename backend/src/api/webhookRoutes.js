const express = require('express');
const router = express.Router();
const { PaymentContext, TelebirrStrategy, ChapaStrategy } = require('../services/payment-service/paymentStrategy');
const { updateBookingStatus } = require('../services/booking-service/bookingService');
const { publishEvent } = require('../config/rabbitmq');

// Telebirr webhook
router.post('/telebirr', async (req, res) => {
  const signature = req.headers['x-telebirr-signature'];
  const paymentContext = new PaymentContext(new TelebirrStrategy(
    process.env.TELEBIRR_API_KEY,
    process.env.TELEBIRR_API_SECRET,
    process.env.TELEBIRR_BASE_URL
  ));
  
  const isValid = await paymentContext.verifyWebhook(req.body, signature);
  
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  const { transactionId, status, bookingId } = req.body;
  
  if (status === 'completed') {
    await updateBookingStatus(bookingId, 'confirmed');
    await publishEvent('payment.completed', { transactionId, bookingId });
  } else if (status === 'failed') {
    await updateBookingStatus(bookingId, 'payment_failed');
    await publishEvent('payment.failed', { transactionId, bookingId });
  }
  
  res.json({ received: true });
});

// Chapa webhook
router.post('/chapa', async (req, res) => {
  const signature = req.headers['x-chapa-signature'];
  const paymentContext = new PaymentContext(new ChapaStrategy(
    process.env.CHAPA_API_KEY,
    process.env.CHAPA_BASE_URL
  ));
  
  const isValid = await paymentContext.verifyWebhook(req.body, signature);
  
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  const { reference, status, bookingId } = req.body;
  
  if (status === 'success') {
    await updateBookingStatus(bookingId, 'confirmed');
    await publishEvent('payment.completed', { transactionId: reference, bookingId });
  }
  
  res.json({ received: true });
});

module.exports = router;