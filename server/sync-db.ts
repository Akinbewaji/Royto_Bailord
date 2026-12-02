import dotenv from 'dotenv';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

dotenv.config();

import { neon } from '@neondatabase/serverless';
import { initializeDatabase, getProducts, getReviews, saveOrder, getOrderByNumber } from './neon.ts';

async function syncAndVerify() {
  console.log('--- 1. Testing Neon Connection ---');
  const dbUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (!dbUrl) {
    console.error('ERROR: No DATABASE_URL found in environment.');
    process.exit(1);
  }
  console.log('Database URL configured:', dbUrl.split('@')[1] || 'found');

  const sql = neon(dbUrl);
  const nowResult = await sql`SELECT NOW() as current_time, version() as pg_version`;
  console.log('Connected to Neon successfully!');
  console.log('Postgres Time:', nowResult[0].current_time);
  console.log('Postgres Version:', nowResult[0].pg_version);

  console.log('\n--- 2. Initializing & Migrating Tables ---');
  await initializeDatabase();

  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `;
  console.log('Tables in database:', tables.map((t: any) => t.table_name));

  console.log('\n--- 3. Verifying Products Sync ---');
  const products = await getProducts();
  console.log(`Verified ${products.length} products in catalog.`);
  if (products.length > 0) {
    console.log(`Sample product: "${products[0].title}" ($${products[0].price}) - Category: ${products[0].category}`);
  }

  console.log('\n--- 4. Verifying Reviews Sync ---');
  if (products.length > 0) {
    const reviews = await getReviews(products[0].id);
    console.log(`Reviews for product ${products[0].id}: ${reviews.length} reviews`);
  }

  console.log('\n--- 5. Verifying Real-Time Order Storage ---');
  const testOrderNum = `TEST-${Date.now()}`;
  const testOrder = await saveOrder({
    id: `test-ord-${Date.now()}`,
    orderNumber: testOrderNum,
    userEmail: 'sync-test@roytostore.com',
    userName: 'Sync Verification User',
    shippingAddress: {
      fullName: 'Sync Verification User',
      email: 'sync-test@roytostore.com',
      phone: '+1-555-0199',
      street: '100 Innovation Way',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      country: 'United States'
    },
    items: [
      {
        productId: products[0]?.id || 'rto-audio-01',
        title: products[0]?.title || 'Royto Studio Acoustic Headphones',
        price: products[0]?.price || 380,
        quantity: 1,
        imageUrl: products[0]?.imageUrl || ''
      }
    ],
    subtotal: 380,
    discount: 0,
    shippingFee: 0,
    tax: 30.4,
    total: 410.4,
    paymentMethod: 'credit_card',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  });

  const retrieved = await getOrderByNumber(testOrderNum);
  if (retrieved && retrieved.orderNumber === testOrderNum) {
    console.log('Order write & read verified in Neon database:', retrieved.orderNumber);
    // Clean up test order
    await sql`DELETE FROM royto_orders WHERE order_number = ${testOrderNum}`;
    console.log('Cleaned up verification test order.');
  } else {
    console.warn('Could not verify retrieved order.');
  }

  console.log('\n=== Database Sync & Real-Time Readiness Complete ===');
}

syncAndVerify().catch(err => {
  console.error('[Sync Error]', err);
  process.exit(1);
});
