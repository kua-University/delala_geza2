const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
});

class UserRepository {
  async findByEmail(email) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  }

  async findById(id) {
    const result = await pool.query('SELECT id, email, full_name, phone, role, profile_picture, email_verified, last_login, created_at FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  async create(user) {
    const result = await pool.query(
      `INSERT INTO users (id, email, password, full_name, phone, role, created_at, email_verified) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING id, email, full_name, phone, role`,
      [user.id, user.email, user.password, user.fullName, user.phone, user.role, user.createdAt, user.emailVerified]
    );
    return result.rows[0];
  }

  async updateLastLogin(id) {
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [id]);
  }

  async updatePassword(id, password) {
    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [password, id]);
  }

  async verifyEmail(id) {
    await pool.query('UPDATE users SET email_verified = true WHERE id = $1', [id]);
  }
}

module.exports = new UserRepository();