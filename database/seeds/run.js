const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../backend/.env') });

// Connect to your database
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rental_platform',
  user: process.env.DB_USER || 'Servers',
  password: process.env.DB_PASSWORD || '',
});

async function runSeeds() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Seeding database with sample data...');
    console.log(`📊 Connected to: ${process.env.DB_NAME || 'rental_platform'}`);
    
    // Check if already seeded
    const check = await client.query("SELECT COUNT(*) FROM users");
    const userCount = parseInt(check.rows[0].count);
    
    if (userCount > 0) {
      console.log(`⚠️ Database already has ${userCount} users. Skipping seed.`);
      console.log('💡 To reseed, delete data first or create a fresh database.');
      return;
    }
    
    // Hash password for all test users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // ============================================
    // CREATE TEST USERS
    // ============================================
    const users = [
      { email: 'renter@test.com', full_name: 'Test Renter', role: 'renter', phone: '+251911111111' },
      { email: 'seller@test.com', full_name: 'Test Seller', role: 'seller', phone: '+251922222222' },
      { email: 'buyer@test.com', full_name: 'Test Buyer', role: 'buyer', phone: '+251933333333' },
      { email: 'admin@test.com', full_name: 'Admin User', role: 'admin', phone: '+251944444444' },
    ];
    
    const userIds = {};
    
    for (const user of users) {
      const result = await client.query(
        `INSERT INTO users (email, password, full_name, phone, role, email_verified) 
         VALUES ($1, $2, $3, $4, $5, true) 
         RETURNING id, email, role`,
        [user.email, hashedPassword, user.full_name, user.phone, user.role]
      );
      userIds[user.role] = result.rows[0].id;
      console.log(`✅ Created ${user.role}: ${user.email} (ID: ${result.rows[0].id})`);
    }
    
    // ============================================
    // CREATE SAMPLE PROPERTIES
    // ============================================
    const properties = [
      {
        title: 'Modern 2BR Apartment in Bole',
        description: 'Beautiful modern apartment in the heart of Bole, close to shopping malls and restaurants. Features include fully equipped kitchen, balcony with city view, and 24/7 security.',
        price: 15000,
        property_type: 'apartment',
        bedrooms: 2,
        bathrooms: 2,
        area: 120,
        address: 'Bole Road, near Edna Mall',
        city: 'Addis Ababa',
        district: 'Bole',
        latitude: 9.0320,
        longitude: 38.7469,
        amenities: ['WiFi', 'Parking', 'Kitchen', 'TV', 'Elevator', 'Security'],
        images: ['https://placehold.co/800x600/2563eb/white?text=Modern+Apartment'],
      },
      {
        title: 'Spacious Family House in Kazanchis',
        description: 'Large family home with garden and terrace. Perfect for families. Includes parking for 2 cars, servant quarters, and beautiful garden.',
        price: 35000,
        property_type: 'house',
        bedrooms: 4,
        bathrooms: 3,
        area: 280,
        address: 'Kazanchis, near UNECA',
        city: 'Addis Ababa',
        district: 'Kirkos',
        latitude: 9.0220,
        longitude: 38.7669,
        amenities: ['WiFi', 'Parking', 'Garden', 'Pet Friendly', 'Gym', 'Terrace'],
        images: ['https://placehold.co/800x600/10b981/white?text=Family+House'],
      },
      {
        title: 'Cozy Studio in Mexico',
        description: 'Perfect for singles or couples. Fully furnished studio with modern finishes. Walking distance to supermarkets and cafes.',
        price: 8000,
        property_type: 'studio',
        bedrooms: 1,
        bathrooms: 1,
        area: 45,
        address: 'Mexico Road, near Stadium',
        city: 'Addis Ababa',
        district: 'Kirkos',
        latitude: 9.0120,
        longitude: 38.7569,
        amenities: ['WiFi', 'TV', 'Furnished', 'Water Included'],
        images: ['https://placehold.co/800x600/f59e0b/white?text=Cozy+Studio'],
      },
      {
        title: 'Luxury Condo in Summit',
        description: 'High-end condo with panoramic views. Includes pool, gym, and 24/7 concierge service.',
        price: 45000,
        property_type: 'condo',
        bedrooms: 3,
        bathrooms: 3,
        area: 180,
        address: 'Summit, near Bole International Airport',
        city: 'Addis Ababa',
        district: 'Bole',
        latitude: 9.0080,
        longitude: 38.7869,
        amenities: ['WiFi', 'Parking', 'Pool', 'Gym', 'Concierge', 'Central AC'],
        images: ['https://placehold.co/800x600/ef4444/white?text=Luxury+Condo'],
      },
    ];
    
    const propertyIds = [];
    
    for (const prop of properties) {
      const result = await client.query(
        `INSERT INTO properties (
          seller_id, title, description, price, property_type, 
          bedrooms, bathrooms, area, address, city, district, 
          latitude, longitude, amenities, images, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'active')
        RETURNING id, title`,
        [
          userIds.seller,
          prop.title,
          prop.description,
          prop.price,
          prop.property_type,
          prop.bedrooms,
          prop.bathrooms,
          prop.area,
          prop.address,
          prop.city,
          prop.district,
          prop.latitude,
          prop.longitude,
          prop.amenities,
          prop.images,
        ]
      );
      propertyIds.push(result.rows[0].id);
      console.log(`✅ Created property: ${prop.title} (ETB ${prop.price.toLocaleString()}/month)`);
    }
    
    // ============================================
    // CREATE SAVED PROPERTIES (for renter)
    // ============================================
    await client.query(
      `INSERT INTO saved_properties (user_id, property_id) 
       VALUES ($1, $2)`,
      [userIds.renter, propertyIds[0]]
    );
    console.log(`✅ Renter saved first property`);
    
    // ============================================
    // CREATE A BOOKING
    // ============================================
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 7);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 14);
    
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        property_id, renter_id, start_date, end_date, guests, total_amount, status
      ) VALUES ($1, $2, $3, $4, $5, $6, 'confirmed')
      RETURNING id`,
      [propertyIds[0], userIds.renter, startDate, endDate, 2, 15000 * 7]
    );
    console.log(`✅ Created test booking for renter`);
    
    // ============================================
    // CREATE A REVIEW
    // ============================================
    await client.query(
      `INSERT INTO reviews (property_id, user_id, rating, comment)
       VALUES ($1, $2, 5, 'Amazing property! Very clean and great location. The host was super helpful.')`,
      [propertyIds[0], userIds.renter]
    );
    console.log(`✅ Created 5-star review`);
    
    // Update property rating
    await client.query(
      `UPDATE properties SET rating = 5.0 WHERE id = $1`,
      [propertyIds[0]]
    );
    
    // ============================================
    // SEED COMPLETE
    // ============================================
    console.log('\n' + '='.repeat(50));
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(50));
    
    // Get summary counts
    const counts = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM properties) as properties,
        (SELECT COUNT(*) FROM bookings) as bookings,
        (SELECT COUNT(*) FROM reviews) as reviews
    `);
    
    console.log('\n📊 Database Summary:');
    console.log(`   👥 Users: ${counts.rows[0].users}`);
    console.log(`   🏠 Properties: ${counts.rows[0].properties}`);
    console.log(`   📅 Bookings: ${counts.rows[0].bookings}`);
    console.log(`   ⭐ Reviews: ${counts.rows[0].reviews}`);
    
    console.log('\n📝 TEST LOGIN CREDENTIALS:');
    console.log('   ┌─────────────────┬──────────────────────┬─────────────┐');
    console.log('   │ Role            │ Email                 │ Password    │');
    console.log('   ├─────────────────┼──────────────────────┼─────────────┤');
    console.log('   │ 🏠 Renter       │ renter@test.com       │ password123 │');
    console.log('   │ 🏪 Seller       │ seller@test.com       │ password123 │');
    console.log('   │ 💰 Buyer        │ buyer@test.com        │ password123 │');
    console.log('   │ 👑 Admin        │ admin@test.com        │ password123 │');
    console.log('   └─────────────────┴──────────────────────┴─────────────┘');
    
    console.log('\n🚀 You can now start your app!');
    console.log('   Backend: cd backend && npm run dev');
    console.log('   Frontend: cd frontend && npm start');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running!');
      console.error('   Start PostgreSQL from Services or run: net start postgresql');
    }
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the seed
runSeeds().catch(console.error);