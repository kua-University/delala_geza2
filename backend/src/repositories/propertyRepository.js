const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
});

class PropertyRepository {
  async create(property) {
    const result = await pool.query(
      `INSERT INTO properties (
        id, seller_id, title, description, price, property_type, 
        bedrooms, bathrooms, area, address, city, district, 
        latitude, longitude, amenities, images, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *`,
      [
        property.id, property.sellerId, property.title, property.description, property.price,
        property.propertyType, property.bedrooms, property.bathrooms, property.area,
        property.address, property.city, property.district, property.latitude, property.longitude,
        property.amenities, property.images, property.status, property.createdAt, property.updatedAt
      ]
    );
    return result.rows[0];
  }

  async findById(id) {
    const result = await pool.query(
      `SELECT p.*, u.full_name as seller_name, u.email as seller_email 
       FROM properties p 
       LEFT JOIN users u ON p.seller_id = u.id 
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  async findAll(page, limit, filters, sortBy) {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM properties WHERE status = $1';
    const params = ['active'];
    let paramIndex = 2;

    if (filters.minPrice) {
      query += ` AND price >= $${paramIndex++}`;
      params.push(filters.minPrice);
    }
    if (filters.maxPrice) {
      query += ` AND price <= $${paramIndex++}`;
      params.push(filters.maxPrice);
    }
    if (filters.propertyType) {
      query += ` AND property_type = $${paramIndex++}`;
      params.push(filters.propertyType);
    }
    if (filters.bedrooms) {
      query += ` AND bedrooms >= $${paramIndex++}`;
      params.push(filters.bedrooms);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    const totalResult = await pool.query('SELECT COUNT(*) FROM properties WHERE status = $1', ['active']);
    
    return {
      properties: result.rows,
      total: parseInt(totalResult.rows[0].count)
    };
  }

  async findNearby(lat, lng, radius, limit, offset) {
    // Simple bounding box for radius (works without PostGIS)
    const latDelta = radius / 111;
    const lngDelta = radius / (111 * Math.cos(lat * Math.PI / 180));
    const minLat = lat - latDelta;
    const maxLat = lat + latDelta;
    const minLng = lng - lngDelta;
    const maxLng = lng + lngDelta;

    const result = await pool.query(
      `SELECT * FROM properties 
       WHERE status = 'active' 
       AND latitude BETWEEN $1 AND $2 
       AND longitude BETWEEN $3 AND $4 
       ORDER BY created_at DESC 
       LIMIT $5 OFFSET $6`,
      [minLat, maxLat, minLng, maxLng, limit, offset]
    );
    
    return result.rows;
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let paramIndex = 1;
    
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }
    values.push(id);
    
    const query = `UPDATE properties SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async delete(id) {
    await pool.query('DELETE FROM properties WHERE id = $1', [id]);
  }

  async incrementViews(id) {
    await pool.query('UPDATE properties SET views_count = views_count + 1 WHERE id = $1', [id]);
  }

  async saveForUser(userId, propertyId) {
    await pool.query(
      'INSERT INTO saved_properties (user_id, property_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, propertyId]
    );
  }

  async unsaveForUser(userId, propertyId) {
    await pool.query('DELETE FROM saved_properties WHERE user_id = $1 AND property_id = $2', [userId, propertyId]);
  }
}

module.exports = new PropertyRepository();