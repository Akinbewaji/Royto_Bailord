// Realistic sync-latency test:
//  - "website" client mimics src/context/CartContext.tsx (300ms debounced PUT)
//  - "mobile" client mimics mobile/src/contexts/CartContext.tsx (500ms GET poll)
// Measures time from "user taps Add to Cart on the website" until the
// item is rendered in the mobile app's cart state.
const BASE = process.env.API_BASE || 'http://localhost:3000';
const EMAIL = `latency_${Date.now()}@royto-test.dev`;
const PASS = 'testpass123';

const json = (path, init) =>
  fetch(`${BASE}${path}`, init).then(r => r.json());
const post = (path, payload) =>
  json(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });

await post('/api/auth/register', { name: 'Latency Tester', email: EMAIL, password: PASS });
await post('/api/auth/login', { email: EMAIL, password: PASS });

const item = {
  productId: 'prod_latency_1',
  title: 'Latency Probe',
  price: 49.99,
  quantity: 1,
  imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
};

// ── Mobile app side: poll every 500ms, exactly like the app's interval ──
let mobileSeenAt = null;
let mobileCart = [];
const poll = setInterval(async () => {
  try {
    const { items } = await json(`/api/cart/${encodeURIComponent(EMAIL)}`);
    if (Array.isArray(items) && items.some(i => i.productId === item.productId)) {
      if (mobileSeenAt === null) mobileSeenAt = Date.now();
      mobileCart = items;
    }
  } catch { /* the app logs and retries on the next tick */ }
}, 500);

// ── Website side: user taps Add to Cart, debounced 300ms push ──
const t0 = Date.now();
setTimeout(async () => {
  await json(`/api/cart/${encodeURIComponent(EMAIL)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [item] }),
  });
}, 300);

// Wait up to 6s for the app to observe it
await new Promise(r => setTimeout(r, 6000));
clearInterval(poll);

if (mobileSeenAt === null) {
  console.log('FAIL: item never appeared on the mobile client within 6s');
  process.exit(1);
}

const latency = mobileSeenAt - t0;
const ok = latency <= 2000;
console.log(`${ok ? 'PASS' : 'FAIL'}  website add -> mobile cart visible in ${latency}ms`);
console.log(`      mobile cart now holds ${mobileCart.length} item(s): ${mobileCart.map(i => i.title).join(', ')}`);
process.exit(ok ? 0 : 1);
