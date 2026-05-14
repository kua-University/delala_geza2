const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../middleware/auth');

// Create a payment
router.post('/', authenticate, authorize(['renter']), async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;
    
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    // Create payment record
    const paymentId = require('crypto').randomUUID();
    const transactionId = 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    
    const result = await pool.query(
      `INSERT INTO payments (id, booking_id, amount, payment_method, transaction_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING *`,
      [paymentId, bookingId, amount, paymentMethod, transactionId, 'completed']
    );
    
    // Update booking with payment_id
    await pool.query(
      'UPDATE bookings SET payment_id = $1, status = $2 WHERE id = $3',
      [paymentId, 'confirmed', bookingId]
    );
    
    res.status(201).json({
      success: true,
      message: 'Payment processed successfully',
      payment: result.rows[0]
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
});

// Get payment by booking ID
router.get('/booking/:bookingId', authenticate, async (req, res) => {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    const result = await pool.query(
      'SELECT * FROM payments WHERE booking_id = $1',
      [req.params.bookingId]
    );
    
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch payment' });
  }
});

// Webhook for payment gateways
router.post('/webhook/telebirr', async (req, res) => {
  console.log('Telebirr webhook received:', req.body);
  res.json({ received: true });
});

router.post('/webhook/chapa', async (req, res) => {
  console.log('Chapa webhook received:', req.body);
  res.json({ received: true });
});

module.exports = router;