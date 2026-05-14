const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../middleware/auth');
const { createBookingSaga } = require('../../../services/booking-service/sagaOrchestrator');

// Create a new booking
router.post('/', authenticate, authorize(['renter']), async (req, res) => {
  try {
    const { propertyId, startDate, endDate, guests, totalAmount, paymentMethod } = req.body;
    
    const bookingData = {
      booking: {
        propertyId,
        renterId: req.user.userId,
        startDate,
        endDate,
        guests,
        totalAmount
      },
      paymentMethod,
      transactionId: 'txn_' + Date.now()
    };
    
    const result = await createBookingSaga(bookingData);
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      bookingId: result.data.bookingId
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: error.message || 'Failed to create booking' });
  }
});

// Get user's bookings
router.get('/my-bookings', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    // Simple query for now
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    const offset = (page - 1) * limit;
    const result = await pool.query(
      `SELECT b.*, p.title as property_title, p.images as property_images 
       FROM bookings b 
       JOIN properties p ON b.property_id = p.id 
       WHERE b.renter_id = $1 
       ORDER BY b.created_at DESC 
       LIMIT $2 OFFSET $3`,
      [req.user.userId, limit, offset]
    );
    
    res.json({
      data: result.rows,
      page: parseInt(page),
      limit: parseInt(limit),
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Cancel a booking
router.put('/:id/cancel', authenticate, authorize(['renter']), async (req, res) => {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    await pool.query(
      'UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 AND renter_id = $3',
      ['cancelled', req.params.id, req.user.userId]
    );
    
    res.json({ success: true, message: 'Booking cancelled' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

module.exports = router;