const express = require('express');
const router = express.Router();
const { authenticate } = require('../../../middleware/auth');

// Get current user profile
router.get('/me', authenticate, async (req, res) => {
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
      'SELECT id, email, full_name, phone, role, profile_picture, email_verified, created_at FROM users WHERE id = $1',
      [req.user.userId]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;