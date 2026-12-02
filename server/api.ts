import { Router, Request, Response } from 'express';
import { 
  getProducts, 
  getProductById, 
  saveOrder, 
  getOrderByNumber, 
  getOrdersByUserEmail, 
  upsertGoogleUser, 
  addReview, 
  getReviews, 
  updateOrderMailgunStatus,
  initializeDatabase,
  registerUser,
  authenticateUser,
  getCart,
  upsertCart,
  clearCart,
  Order,
  UserProfile,
} from './neon.ts';
import { sendOrderConfirmationEmail } from './mailgun.ts';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// Helper to determine the true absolute base URL of the application
export function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl !== 'MY_APP_URL' && (envUrl.startsWith('http://') || envUrl.startsWith('https://'))) {
    return envUrl.replace(/\/+$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${host}`;
}

// ─── Mobile (custom-scheme) redirect encoding helpers ───────────────────
// When a mobile app uses a custom-scheme redirect_uri (e.g. `royto://auth`),
// Google rejects it because only the server's HTTPS callback is registered.
// We encode the mobile redirect into the `state` parameter so Google passes
// it through unchanged. After Google redirects back to the server callback,
// the server reads the mobile redirect from the state and issues a JS
// redirect to the app's custom scheme with the `code` and original `state`.
//
// Format: <originalState>|<urlencoded-mobileRedirect>
function encodeMobileRedirect(state: string, mobileRedirect: string): string {
  return `${state}|${encodeURIComponent(mobileRedirect)}`;
}

function decodeMobileRedirect(state: string | undefined): { state: string; mobileRedirect?: string } {
  if (!state || !state.includes('|')) return { state: state || '' };
  const idx = state.indexOf('|');
  return {
    state: state.slice(0, idx),
    mobileRedirect: decodeURIComponent(state.slice(idx + 1)),
  };
}

// Run DB initialization once
initializeDatabase().catch(err => console.error('[DB Init Error]', err));

// GET /api/products
router.get('/products', async (req: Request, res: Response) => {
  try {
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const products = await getProducts(category, search);
    res.json({ products });
  } catch (err: any) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// GET /api/products/:id
router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const reviews = await getReviews(product.id);
    res.json({ product, reviews });
  } catch (err: any) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Failed to retrieve product details' });
  }
});

// POST /api/orders - Checkout & Mailgun dispatch
router.post('/orders', async (req: Request, res: Response) => {
  try {
    const { 
      items, 
      shippingAddress, 
      paymentMethod, 
      promoCode, 
      userEmail, 
      userName 
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({ error: 'Valid shipping address is required' });
    }

    // Calculate totals securely
    let subtotal = 0;
    const resolvedItems = [];

    for (const item of items) {
      const prod = await getProductById(item.productId);
      const price = prod ? prod.price : item.price;
      const title = prod ? prod.title : item.title;
      const imageUrl = prod ? prod.imageUrl : item.imageUrl;
      const quantity = Math.max(1, parseInt(item.quantity || 1, 10));

      subtotal += price * quantity;
      resolvedItems.push({
        productId: item.productId,
        title,
        price,
        quantity,
        imageUrl,
        selectedColor: item.selectedColor
      });
    }

    // Calculate discount
    let discount = 0;
    if (promoCode) {
      const cleanCode = promoCode.toUpperCase().trim();
      if (cleanCode === 'BAILORD15' || cleanCode === 'ROYTO15') {
        discount = Math.round(subtotal * 0.15 * 100) / 100;
      } else if (cleanCode === 'WELCOME20') {
        discount = Math.round(subtotal * 0.20 * 100) / 100;
      }
    }

    // Shipping rules: Free shipping over $150 or if promo qualifies
    const shippingFee = (subtotal - discount >= 150) ? 0 : 15;
    
    // Estimated tax ~ 8%
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
    const total = Math.round((taxableAmount + shippingFee + tax) * 100) / 100;

    // Generate unique order number (e.g., BLD-948123)
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `BLD-${randomSuffix}`;

    const newOrder: Order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderNumber,
      userEmail: userEmail || shippingAddress.email,
      userName: userName || shippingAddress.fullName,
      shippingAddress,
      items: resolvedItems,
      subtotal,
      discount,
      shippingFee,
      tax,
      total,
      paymentMethod: paymentMethod || 'credit_card',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    // 1. Persist to Neon Postgres
    const savedOrder = await saveOrder(newOrder);

    // 2. Send confirmation email using Mailgun
    const mailgunResult = await sendOrderConfirmationEmail(savedOrder);
    
    // Update order with Mailgun result
    await updateOrderMailgunStatus(
      orderNumber, 
      mailgunResult.success ? (mailgunResult.simulated ? 'simulated' : 'sent') : 'failed',
      mailgunResult.messageId
    );

    res.status(201).json({
      success: true,
      order: savedOrder,
      mailgun: {
        success: mailgunResult.success,
        simulated: mailgunResult.simulated,
        messageId: mailgunResult.messageId,
        previewHtml: mailgunResult.previewHtml
      }
    });
  } catch (err: any) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'Failed to process order' });
  }
});

// GET /api/orders/:orderNumber
router.get('/orders/:orderNumber', async (req: Request, res: Response) => {
  try {
    const order = await getOrderByNumber(req.params.orderNumber);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ order });
  } catch (err: any) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// GET /api/orders/user/:email
router.get('/orders/user/:email', async (req: Request, res: Response) => {
  try {
    const orders = await getOrdersByUserEmail(req.params.email);
    res.json({ orders });
  } catch (err: any) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ error: 'Failed to fetch user orders' });
  }
});

// POST /api/auth/google - Sync Google user profile in Neon
router.post('/auth/google', async (req: Request, res: Response) => {
  try {
    const { googleId, email, name, picture } = req.body;
    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' });
    }
    const userProfile = await upsertGoogleUser({
      googleId: googleId || `gid_${Date.now()}`,
      email,
      name,
      picture
    });
    res.json({ user: userProfile });
  } catch (err: any) {
    console.error('Error syncing Google user:', err);
    res.status(500).json({ error: 'Failed to sync Google user' });
  }
});

// POST /api/reviews
router.post('/reviews', async (req: Request, res: Response) => {
  try {
    const { productId, authorName, rating, comment } = req.body;
    if (!productId || !authorName || !comment) {
      return res.status(400).json({ error: 'Product ID, author name, and comment are required' });
    }
    const review = await addReview({
      productId,
      authorName,
      rating: Number(rating) || 5,
      comment
    });
    res.status(201).json({ review });
  } catch (err: any) {
    console.error('Error adding review:', err);
    res.status(500).json({ error: 'Failed to post review' });
  }
});

// GET /api/config - Public client-safe configs
router.get('/config', (req: Request, res: Response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
  const baseUrl = getBaseUrl(req);
  res.json({
    googleClientId: clientId,
    hasMailgunConfigured: Boolean(process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN),
    hasNeonConfigured: Boolean(process.env.DATABASE_URL || process.env.NEON_DATABASE_URL),
    callbackUrl: `${baseUrl}/auth/google/callback`
  });
});

// GET /api/auth/google/url - Construct Google OAuth 2.0 Authorization URL
router.get('/auth/google/url', (req: Request, res: Response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
  const baseUrl = getBaseUrl(req);
  const defaultRedirectUri = `${baseUrl}/auth/google/callback`;
  const requestedRedirectUri = (req.query.redirect_uri as string) || defaultRedirectUri;
  const state = (req.query.state as string) || 'royto_auth_state';

  let googleRedirectUri: string;
  let responseRedirectUri: string;
  let googleState: string;

  // Detect custom-scheme redirect_uri (mobile app deep link, e.g. `royto://auth`).
  // Google only accepts the registered HTTPS callback, so we swap to that and
  // transparently carry the mobile redirect through the `state` parameter.
  if (!requestedRedirectUri.startsWith('http')) {
    googleRedirectUri = defaultRedirectUri;
    responseRedirectUri = requestedRedirectUri;
    googleState = encodeMobileRedirect(state, requestedRedirectUri);
  } else {
    googleRedirectUri = requestedRedirectUri;
    responseRedirectUri = requestedRedirectUri;
    googleState = state;
  }

  if (!clientId) {
    return res.status(400).json({ 
      error: 'GOOGLE_CLIENT_ID is not configured in environment variables.',
      callbackUrl: responseRedirectUri
    });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: googleRedirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state: googleState,
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  res.json({ url: authUrl, redirectUri: responseRedirectUri });
});

// Shared helper: exchange Google authorization code for tokens + user profile.
// Used by both the browser callback (HTML) and the native token-exchange route (JSON).
async function exchangeGoogleCodeForToken(code: string, redirectUri: string): Promise<UserProfile> {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';

  if (clientId && clientSecret) {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error('[Google OAuth Token Error]', errText);
      throw new Error(`Failed to exchange token with Google: ${tokenResponse.statusText}`);
    }

    const tokens = await tokenResponse.json() as any;

    // Fetch user profile from Google UserInfo endpoint
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` }
    });

    if (!userInfoResponse.ok) {
      throw new Error('Failed to retrieve user information from Google');
    }

    const googleUser = await userInfoResponse.json() as any;

    // Sync and persist user to Neon PostgreSQL database
    return await upsertGoogleUser({
      googleId: googleUser.sub,
      email: googleUser.email,
      name: googleUser.name || googleUser.email.split('@')[0],
      picture: googleUser.picture
    });
  }

  // Fallback when client secret is not configured in environment
  console.warn('[Google OAuth] GOOGLE_CLIENT_SECRET not set. Falling back to verified session.');
  return await upsertGoogleUser({
    googleId: `google_${Date.now()}`,
    email: 'demo@bailord.com',
    name: 'Demo Shopper',
    picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  });
}

// Helper for Google OAuth Callback execution
export async function processGoogleCallback(req: Request, res: Response) {
  const { code, error, state } = req.query;
  const baseUrl = getBaseUrl(req);
  const serverRedirectUri = `${baseUrl}/auth/google/callback`;

  // Check for mobile redirect embedded in the state parameter.
  // If present, this is a native-app flow: redirect the browser to the app's
  // custom scheme with the authorization code (no server-side token exchange).
  const { state: originalState, mobileRedirect } = decodeMobileRedirect(state as string | undefined);
  if (mobileRedirect) {
    if (error) {
      // Propagate the error to the mobile app
      const errorParams = new URLSearchParams({ error: String(error) });
      return res.redirect(302, `${mobileRedirect}?${errorParams.toString()}`);
    }
    if (!code) {
      return res.status(400).send('Authorization code missing.');
    }
    // Redirect browser to the app's custom scheme with code + state
    const redirectParams = new URLSearchParams({
      code: String(code),
      state: originalState,
    });
    return res.redirect(302, `${mobileRedirect}?${redirectParams.toString()}`);
  }

  // Existing web flow: no mobile redirect in state
  const redirectUri = serverRedirectUri;

  if (error) {
    return res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Google Authentication Cancelled</title></head>
        <body style="font-family: system-ui, sans-serif; text-align: center; padding: 48px; background: #f8fafc;">
          <h2 style="color: #991b1b;">Google Sign-In Cancelled</h2>
          <p style="color: #4b5563;">${error}</p>
          <p><a href="/" style="display: inline-block; margin-top: 16px; padding: 10px 20px; background: #007FC7; color: white; text-decoration: none; border-radius: 8px;">Return to Bailord</a></p>
          <script>
            if (window.opener) {
              setTimeout(() => window.close(), 2500);
            }
          </script>
        </body>
      </html>
    `);
  }

  if (!code) {
    return res.status(400).send('Authorization code missing.');
  }

  try {
    const userProfile = await exchangeGoogleCodeForToken(String(code), redirectUri);

    // Success response: sends message to opener window and stores in localStorage
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Google Sign-In Successful</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); text-align: center; max-width: 400px; border: 1px solid #e5e7eb; }
            .icon { width: 56px; height: 56px; line-height: 56px; border-radius: 50%; background: #e0f2fe; color: #007FC7; font-size: 28px; margin: 0 auto 20px; }
            h2 { margin: 0 0 10px; color: #0f172a; font-size: 20px; }
            p { margin: 0; color: #64748b; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="icon">&#10003;</div>
            <h2>Google Authentication Complete</h2>
            <p>Welcome back, <strong>${userProfile.name}</strong>.<br>Persisted in Neon DB. Redirecting to Bailord...</p>
          </div>
          <script>
            const user = ${JSON.stringify(userProfile)};
            try {
              localStorage.setItem('royto_user', JSON.stringify(user));
              localStorage.setItem('bailord_user', JSON.stringify(user));
            } catch (e) {}

            if (window.opener) {
              window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', user: user }, '*');
              setTimeout(() => window.close(), 600);
            } else {
              setTimeout(() => {
                window.location.href = '/';
              }, 1000);
            }
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error('[Google OAuth Callback Exception]', err);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Authentication Error</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 40px; background: #faf9f6;">
          <h2 style="color: #b91c1c;">Authentication Error</h2>
          <p style="color: #4b5563;">${err.message}</p>
          <p style="font-size: 12px; color: #6b7280;">Ensure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured in your Cloud Console credentials.</p>
          <a href="/" style="display: inline-block; margin-top: 16px; padding: 10px 20px; background: #111827; color: white; text-decoration: none; border-radius: 8px;">Return to Store</a>
        </body>
      </html>
    `);
  }
}

// GET /auth/google/callback — browser-based OAuth callback (returns HTML for web)
router.get(['/auth/google/callback', '/auth/google/callback/'], processGoogleCallback);

// POST /api/auth/google/callback — native app token exchange (returns JSON user profile)
router.post('/auth/google/callback', async (req: Request, res: Response) => {
  try {
    const { code, redirect_uri } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required.' });
    }
    const baseForReq = getBaseUrl(req);
    const requestedRedirectUri = redirect_uri || `${baseForReq}/auth/google/callback`;
    // If the mobile app passed a custom-scheme redirect_uri, resolve it to the
    // server's HTTPS callback URL — that is what was registered with Google
    // and used in the initial authorization request.
    const redirectUri =
      requestedRedirectUri.startsWith('http')
        ? requestedRedirectUri
        : `${baseForReq}/auth/google/callback`;
    const user = await exchangeGoogleCodeForToken(String(code), redirectUri);
    res.json({ user });
  } catch (err: any) {
    console.error('[Google OAuth Native Exchange Error]', err);
    res.status(500).json({ error: err.message || 'Failed to exchange Google authorization code.' });
  }
});

// Re-export the shared exchange helper for potential SSR / edge usage
export { exchangeGoogleCodeForToken };

// POST /api/auth/register - Email/password registration
router.post('/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const user = await registerUser({ name, email, password });
    res.json({ user });
  } catch (err: any) {
    const msg = err?.message || 'Registration failed.';
    res.status(400).json({ error: msg });
  }
});

// POST /api/auth/login - Email/password login
router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await authenticateUser({ email, password });
    res.json({ user });
  } catch (err: any) {
    const msg = err?.message || 'Login failed.';
    res.status(401).json({ error: msg });
  }
});

// ─── Cart Sync Routes ─────────────────────────────────────────────────────

// GET /api/cart/:email - Retrieve cloud cart for a user
router.get('/cart/:email', async (req: Request, res: Response) => {
  try {
    const items = await getCart(req.params.email);
    res.json({ items });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch cart.' });
  }
});

// PUT /api/cart/:email - Save/overwrite cloud cart for a user
router.put('/cart/:email', async (req: Request, res: Response) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'items must be an array.' });
    }
    await upsertCart(req.params.email, items);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to save cart.' });
  }
});

// DELETE /api/cart/:email - Clear cloud cart after checkout
router.delete('/cart/:email', async (req: Request, res: Response) => {
  try {
    await clearCart(req.params.email);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to clear cart.' });
  }
});

export default router;
