const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
});

class BookingRepository {
  async create(booking) {
    const result = await pool.query(
      `INSERT INTO bookings (id, property_id, renter_id, start_date, end_date, guests, total_amount, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [booking.id, booking.propertyId, booking.renterId, booking.startDate, booking.endDate, 
       booking.guests, booking.totalAmount, booking.status, booking.createdAt]
    );
    return result.rows[0];
  }

  async updateStatus(id, status) {
    const result = await pool.query(
      'UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    return result.rows[0];
  }

  async findByRenter(renterId, page, limit) {
    const offset = (page - 1) * limit;
    const result = await pool.query(
      `SELECT b.*, p.title as property_title, p.images as property_images 
       FROM bookings b 
       JOIN properties p ON b.property_id = p.id 
       WHERE b.renter_id = $1 
       ORDER BY b.created_at DESC 
       LIMIT $2 OFFSET $3`,
      [renterId, limit, offset]
    );
    return result.rows;
  }

  async reserveProperty(propertyId, startDate, endDate) {
    // Check if property is available
    const check = await pool.query(
      `SELECT COUNT(*) FROM bookings 
       WHERE property_id = $1 
       AND status IN ('confirmed', 'pending')
       AND (start_date, end_date) OVERLAPS ($2, $3)`,
      [propertyId, startDate, endDate]
    );
    
    if (parseInt(check.rows[0].count) > 0) {
      return false;
    }
    return true;
  }

  async releaseProperty(propertyId, startDate, endDate) {
    // No action needed - just availability check
    return true;
  }
}

module.exports = new BookingRepository();