const express = require('express');
const router = express.Router();

// Simple search endpoint (without Elasticsearch for now)
router.get('/', async (req, res) => {
  try {
    const { q, city, minPrice, maxPrice, limit = 20, page = 1 } = req.query;
    
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    let query = 'SELECT * FROM properties WHERE status = $1';
    const params = ['active'];
    let paramIndex = 2;
    
    if (q) {
      query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR city ILIKE $${paramIndex})`;
      params.push(`%${q}%`);
      paramIndex++;
    }
    
    if (city) {
      query += ` AND city ILIKE $${paramIndex}`;
      params.push(`%${city}%`);
      paramIndex++;
    }
    
    if (minPrice) {
      query += ` AND price >= $${paramIndex}`;
      params.push(parseFloat(minPrice));
      paramIndex++;
    }
    
    if (maxPrice) {
      query += ` AND price <= $${paramIndex}`;
      params.push(parseFloat(maxPrice));
      paramIndex++;
    }
    
    const offset = (page - 1) * limit;
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);
    
    const result = await pool.query(query, params);
    const countResult = await pool.query('SELECT COUNT(*) FROM properties WHERE status = $1', ['active']);
    
    res.json({
      data: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Autocomplete
router.get('/autocomplete', async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    const { Pool } = require('pg');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'rental_platform',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin123',
    });
    
    const result = await pool.query(
      `SELECT DISTINCT city FROM properties 
       WHERE city ILIKE $1 AND status = 'active' 
       LIMIT $2`,
      [`%${q}%`, parseInt(limit)]
    );
    
    res.json({ suggestions: result.rows.map(r => r.city) });
  } catch (error) {
    console.error(error);
    res.json({ suggestions: [] });
  }
});

module.exports = router;