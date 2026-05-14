const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../backend/.env') });

// Database connection - connects to your PostgreSQL database
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'Servers',
  password: process.env.DB_PASSWORD || '',
});

async function runMigrations() {
  const client = await pool.connect();
  
  try {
    console.log('📦 Connecting to database...');
    console.log(`📊 Database: ${process.env.DB_NAME || 'rental_platform'} on ${process.env.DB_HOST || 'localhost'}`);
    
    // Test connection
    const testResult = await client.query('SELECT NOW()');
    console.log(`✅ Database connected at ${testResult.rows[0].now}`);
    
    // Create migrations table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Get all migration files from the migrations folder
    const migrationsDir = __dirname;
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql') && f !== 'run.js')
      .sort();
    
    if (files.length === 0) {
      console.log('⚠️ No migration files found!');
      return;
    }
    
    console.log(`📁 Found ${files.length} migration files`);
    
    // Get executed migrations
    const result = await client.query('SELECT name FROM migrations');
    const executed = new Set(result.rows.map(r => r.name));
    
    // Run pending migrations
    for (const file of files) {
      if (!executed.has(file)) {
        console.log(`🔄 Running migration: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await client.query(sql);
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [file]);
        console.log(`✅ Completed: ${file}`);
      } else {
        console.log(`⏭️ Skipping already executed: ${file}`);
      }
    }
    
    console.log('🎉 All migrations completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migrations
runMigrations().catch(console.error);