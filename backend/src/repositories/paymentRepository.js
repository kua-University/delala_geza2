const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
});

class PaymentRepository {
  async createPayment(payment) {
    const result = await pool.query(
      `INSERT INTO payments (id, booking_id, amount, payment_method, transaction_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [payment.id, payment.bookingId, payment.amount, payment.method, payment.transactionId, payment.status, new Date()]
    );
    return result.rows[0];
  }

  async refundPayment(paymentId) {
    const result = await pool.query(
      'UPDATE payments SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      ['refunded', paymentId]
    );
    return result.rows[0];
  }

  async findByBookingId(bookingId) {
    const result = await pool.query('SELECT * FROM payments WHERE booking_id = $1', [bookingId]);
    return result.rows[0];
  }
}

module.exports = new PaymentRepository();