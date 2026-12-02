// End-to-end test: same-account login + website -> mobile cart sync latency.
const BASE = process.env.API_BASE || 'http://localhost:3000';
const EMAIL = `e2e_${Date.now()}@royto-test.dev`;
const PASS = 'testpass123';

const j = async (path, init) => {
  const res = await fetch(`${BASE}${path}`, init);
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};
const post = (path, payload) =>
  j(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
const put = (path, payload) =>
  j(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

// 1. Register on the "website"
const reg = await post('/api/auth/register', { name: 'E2E Tester', email: EMAIL, password: PASS });
check('register via /api/auth/register', reg.status === 200 && !!reg.body.user?.email, `status=${reg.status}`);

// 2. Log in with the SAME credentials from the "mobile app"
const login = await post('/api/auth/login', { email: EMAIL, password: PASS });
check('mobile login with same account', login.status === 200 && login.body.user?.email === EMAIL, `status=${login.status}`);

// 3. Wrong password is rejected
const bad = await post('/api/auth/login', { email: EMAIL, password: 'wrong-pass' });
check('wrong password rejected', bad.status === 401, `status=${bad.status}`);

// 4. Unauthenticated/guest cart is empty and sign-in cart starts empty
const empty = await j(`/api/cart/${encodeURIComponent(EMAIL)}`);
check('cart empty for new account', empty.status === 200 && Array.isArray(empty.body.items) && empty.body.items.length === 0, `status=${empty.status} items=${JSON.stringify(empty.body.items)}`);

// 5. Website adds item (PUT, mirrors web CartContext debounced push)
const t0 = Date.now();
const item = {
  productId: 'prod_e2e_1',
  title: 'E2E Test Product',
  price: 129.5,
  quantity: 2,
  imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
  selectedColor: 'Midnight Black',
};
const saved = await put(`/api/cart/${encodeURIComponent(EMAIL)}`, { items: [item] });
const putMs = Date.now() - t0;
check('website PUT /api/cart/:email', saved.status === 200 && saved.body.success === true, `status=${saved.status} ${putMs}ms`);

// 6. Mobile polls GET /api/cart/:email until the item appears (app polls every 1s)
let seenAt = null;
let polls = 0;
while (Date.now() - t0 < 5000) {
  polls++;
  const got = await j(`/api/cart/${encodeURIComponent(EMAIL)}`);
  if (got.status === 200 && got.body.items?.length === 1 && got.body.items[0].productId === 'prod_e2e_1') {
    seenAt = Date.now() - t0;
    break;
  }
  await new Promise(r => setTimeout(r, 100));
}
check('mobile sees website cart item', seenAt !== null, `visible after ${seenAt}ms total (${polls} polls)`);

// 7. Mobile edit (quantity bump) -> website poll sees it
const edited = [ { ...item, quantity: 5 } ];
await put(`/api/cart/${encodeURIComponent(EMAIL)}`, { items: edited });
const back = await j(`/api/cart/${encodeURIComponent(EMAIL)}`);
check('mobile edit round-trips to website', back.body.items?.[0]?.quantity === 5, `qty=${back.body.items?.[0]?.quantity}`);

// 8. Products endpoint shared by both clients
const products = await j('/api/products');
check('GET /api/products (shared)', products.status === 200 && products.body.products?.length > 0, `count=${products.body.products?.length}`);

// 9. Cart is keyed per account: second account sees nothing
const EMAIL2 = `e2e_other_${Date.now()}@royto-test.dev`;
await post('/api/auth/register', { name: 'Other', email: EMAIL2, password: PASS });
const otherCart = await j(`/api/cart/${encodeURIComponent(EMAIL2)}`);
check('carts isolated per account', otherCart.body.items?.length === 0, `items=${otherCart.body.items?.length}`);

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
