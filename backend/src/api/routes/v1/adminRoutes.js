const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../middleware/auth');

// Apply admin authentication to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    const result = await pool.query('SELECT id, email, full_name, phone, role, email_verified, created_at FROM users ORDER BY created_at DESC');
    res.json({ data: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get audit logs
router.get('/audit-logs', async (req, res) => {
  res.json({ data: [], message: 'Audit logs feature coming soon' });
});

module.exports = router;
