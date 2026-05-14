const { Client } = require('pg');

async function resetPassword() {
  // Try without password first (trust mode)
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'postgres',
    user: 'postgres'
  });
  
  try {
    console.log('Connecting to PostgreSQL...');
    await client.connect();
    console.log('Connected! Resetting password...');
    await client.query("ALTER USER postgres WITH PASSWORD 'admin123'");
    console.log('✅ Password changed to: admin123');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.log('Connection failed:', err.message);
    console.log('\n💡 You need to enable trust authentication first.');
    console.log('Follow these steps:');
    console.log('1. Open "C:\\Program Files\\PostgreSQL\\18\\data\\pg_hba.conf" as Administrator');
    console.log('2. Find the line: host    all    all    127.0.0.1/32    scram-sha-256');
    console.log('3. Change it to:     host    all    all    127.0.0.1/32    trust');
    console.log('4. Save and restart PostgreSQL');
    process.exit(1);
  }
}

resetPassword();
