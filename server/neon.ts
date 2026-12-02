import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';
import dns from 'dns';
import crypto from 'crypto';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

dotenv.config();

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  badge?: string;
  inStock: boolean;
  features?: string[];
  colors?: string[];
  stockCount?: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  selectedColor?: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userEmail: string;
  userName: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  status: 'confirmed' | 'processing' | 'shipped' | 'delivered';
  mailgunStatus?: string;
  mailgunMessageId?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

// Initial Curated Products Catalog for Bailord
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'rto-audio-01',
    title: 'Bailord Studio Acoustic Headphones',
    subtitle: 'Custom planar-magnetic drivers with adaptive spatial clarity',
    description: 'Precision-engineered wireless over-ear headphones featuring forged aluminum hinges, memory foam lambswool ear cushions, and lossless 32-bit audio architecture.',
    price: 380,
    originalPrice: 420,
    category: 'Tech & Audio',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    reviewsCount: 148,
    badge: 'Bestseller',
    inStock: true,
    features: ['Spatial audio calibration', '42-hour continuous battery', 'Quad noise-canceling beam microphones', 'USB-C lossless passthrough'],
    colors: ['Obsidian Black', 'Lunar Silver', 'Desert Sand'],
    stockCount: 24,
  },
  {
    id: 'rto-watch-02',
    title: 'Bailord Chrono Minimalist Automatic',
    subtitle: 'Exhibition sapphire crystal caseback & Italian calfskin band',
    description: 'A timeless timepiece honoring Bauhaus geometry. Houses a Japanese high-beat automatic movement with 48 hours of power reserve and surgical-grade 316L stainless steel casing.',
    price: 495,
    originalPrice: 560,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    reviewsCount: 96,
    badge: 'Limited Edition',
    inStock: true,
    features: ['5 ATM water resistance', 'Anti-reflective sapphire lens', 'Quick-release strap system', 'Luminescent dial hands'],
    colors: ['Brushed Steel', 'Matte Black', 'Rose Gold'],
    stockCount: 12,
  },
  {
    id: 'rto-leather-03',
    title: 'Bailord Heritage Weekender Duffel',
    subtitle: 'Vegetable-tanned full-grain leather with antique brass hardware',
    description: 'Masterfully stitched weekend companion with reinforced base studs, dedicated ventilated footwear compartment, and TSA-approved dimensions for luxury travel.',
    price: 340,
    originalPrice: 395,
    category: 'Bags & Travel',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    rating: 5.0,
    reviewsCount: 82,
    badge: 'Signature',
    inStock: true,
    features: ['Full-grain saddle leather', 'Padded 16" laptop sleeve', 'Heavy-duty YKK Excella zippers', 'Detachable shoulder sling'],
    colors: ['Cognac Tan', 'Rich Espresso', 'Midnight'],
    stockCount: 18,
  },
  {
    id: 'rto-optics-04',
    title: 'Bailord Atelier Polarized Sunglasses',
    subtitle: 'Hand-polished bio-acetate with category 3 mineral lenses',
    description: 'Iconic keyhole bridge sunglasses crafted in small batches. 100% UV400 polarized clarity with custom five-barrel rivets engineered for lifelong resilience.',
    price: 195,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    reviewsCount: 64,
    badge: 'Popular',
    inStock: true,
    features: ['Polarized green tint lenses', 'Scratch-resistant oleophobic coating', 'Includes hard leather case', 'Handcrafted temples'],
    colors: ['Tortoiseshell', 'Deep Amber', 'Onyx Black'],
    stockCount: 30,
  },
  {
    id: 'rto-living-05',
    title: 'Bailord Ceramic Pour-Over & Carafe Set',
    subtitle: 'Double-walled borosilicate glass & matte ceramic dripper',
    description: 'Elevate morning rituals with our temperature-retentive pour-over station. Designed with optimal 60-degree flow ridges for clean, full-bodied extraction.',
    price: 110,
    originalPrice: 130,
    category: 'Home & Living',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    reviewsCount: 112,
    badge: 'Staff Pick',
    inStock: true,
    features: ['750ml thermal carafe capacity', 'Precision flow spiral ribs', 'Walnut wooden collar lid', 'BPA & lead-free ceramic'],
    colors: ['Matte Chalk', 'Charcoal Smoke', 'Sandstone'],
    stockCount: 45,
  },
  {
    id: 'rto-tech-06',
    title: 'Bailord MagCharge Solid Walnut Station',
    subtitle: 'Triple 15W Qi2 wireless charging with weighted brass base',
    description: 'Milled from a single block of sustainably harvested American walnut. Simultaneously powers phone, earbuds, and smartwatch with concealed braided cable management.',
    price: 165,
    originalPrice: 190,
    category: 'Tech & Audio',
    imageUrl: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    reviewsCount: 77,
    badge: 'New Arrival',
    inStock: true,
    features: ['True 15W fast magnetic alignment', 'Natural oil wood finish', 'Heat dissipation alloy tray', 'Includes 65W GaN wall brick'],
    colors: ['Walnut Brass', 'Smoked Ash Silver'],
    stockCount: 22,
  },
  {
    id: 'rto-apparel-07',
    title: 'Bailord Cashmere Relaxed Overshirt',
    subtitle: 'Grade-A Mongolian cashmere blended with organic combed cotton',
    description: 'The definitive transitional layer. Boasts horn buttons, tailored chest pockets, and buttery softness that wears effortlessly through all four seasons.',
    price: 260,
    category: 'Apparel',
    imageUrl: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    reviewsCount: 53,
    badge: 'Premium',
    inStock: true,
    features: ['100% ethically sourced cashmere', 'Mother-of-pearl reinforced buttons', 'Pre-washed for zero shrinkage', 'Tailored relaxed cut'],
    colors: ['Oatmeal Heather', 'Deep Navy', 'Forest Olive'],
    stockCount: 16,
  },
  {
    id: 'rto-living-08',
    title: 'Bailord Brass & Stone Ultrasonic Diffuser',
    subtitle: 'Cast stoneware cover with whisper-quiet fine mist diffusion',
    description: 'Transform your space into a sanctuary of ambient serenity. Features subtle warm LED glow, 8-hour continuous runtime, and automatic safety shut-off.',
    price: 135,
    originalPrice: 155,
    category: 'Home & Living',
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    reviewsCount: 89,
    badge: 'Bestseller',
    inStock: true,
    features: ['500 sq ft room coverage', 'Ultrasonic cold vapor technology', 'Ambient mood illumination', 'Natural textured matte stone'],
    colors: ['Terracotta', 'Raw Clay', 'Nordic White'],
    stockCount: 38,
  }
];

// Fallback in-memory database storage if Neon connection string is not provided
class FallbackStore {
  products: Product[] = [...INITIAL_PRODUCTS];
  orders: Order[] = [];
  users: UserProfile[] = [];
  reviews: Review[] = [];
  carts: Record<string, CartSyncItem[]> = {};

  constructor() {
    // Seed sample reviews
    this.reviews = [
      {
        id: 'rev-1',
        productId: 'rto-audio-01',
        authorName: 'Marcus Sterling',
        rating: 5,
        comment: 'The soundstage on these headphones is astonishing. Build quality feels like an heirloom.',
        verifiedPurchase: true,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: 'rev-2',
        productId: 'rto-watch-02',
        authorName: 'Elena Rostova',
        rating: 5,
        comment: 'Simple, breathtakingly elegant watch. Keeps time with precision and gets compliments daily.',
        verifiedPurchase: true,
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
      },
      {
        id: 'rev-3',
        productId: 'rto-leather-03',
        authorName: 'Julian Vance',
        rating: 5,
        comment: 'Leather smells incredible and the shoe compartment makes weekend trips effortless.',
        verifiedPurchase: true,
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString()
      }
    ];
  }
}

const fallbackStore = new FallbackStore();

// Neon Client initialization
const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';
let isNeonAvailable = false;
let sqlExecutor: any = null;

if (connectionString && connectionString.startsWith('postgres')) {
  try {
    sqlExecutor = neon(connectionString);
    isNeonAvailable = true;
    console.log('[Neon] Initialized Neon PostgreSQL connection pool');
  } catch (err) {
    console.warn('[Neon] Failed to initialize Neon client, using resilient fallback store:', err);
    isNeonAvailable = false;
  }
}

// Auto-run migrations on Neon database
export async function initializeDatabase() {
  if (!isNeonAvailable || !sqlExecutor) {
    return;
  }

  try {
    // Create products table
    await sqlExecutor`
      CREATE TABLE IF NOT EXISTS royto_products (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        subtitle TEXT,
        description TEXT NOT NULL,
        price NUMERIC(10, 2) NOT NULL,
        original_price NUMERIC(10, 2),
        category VARCHAR(100) NOT NULL,
        image_url TEXT NOT NULL,
        rating NUMERIC(3, 2) DEFAULT 5.0,
        reviews_count INT DEFAULT 0,
        badge VARCHAR(50),
        in_stock BOOLEAN DEFAULT true,
        features JSONB,
        colors JSONB,
        stock_count INT DEFAULT 20,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create orders table
    await sqlExecutor`
      CREATE TABLE IF NOT EXISTS royto_orders (
        id VARCHAR(64) PRIMARY KEY,
        order_number VARCHAR(32) UNIQUE NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        user_name VARCHAR(255) NOT NULL,
        shipping_address JSONB NOT NULL,
        items JSONB NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        discount NUMERIC(10, 2) DEFAULT 0,
        shipping_fee NUMERIC(10, 2) NOT NULL,
        tax NUMERIC(10, 2) NOT NULL,
        total NUMERIC(10, 2) NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        mailgun_status VARCHAR(50),
        mailgun_message_id TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create users table
    await sqlExecutor`
      CREATE TABLE IF NOT EXISTS royto_users (
        id VARCHAR(64) PRIMARY KEY,
        google_id VARCHAR(128) UNIQUE,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        picture TEXT,
        password_hash TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Ensure password_hash column exists on existing installations
    await sqlExecutor`
      ALTER TABLE royto_users ADD COLUMN IF NOT EXISTS password_hash TEXT;
    `;

    // Create reviews table
    await sqlExecutor`
      CREATE TABLE IF NOT EXISTS royto_reviews (
        id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL,
        author_name VARCHAR(255) NOT NULL,
        rating INT NOT NULL,
        comment TEXT NOT NULL,
        verified_purchase BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create carts table for cross-device cart sync
    await sqlExecutor`
      CREATE TABLE IF NOT EXISTS royto_carts (
        user_email VARCHAR(255) PRIMARY KEY,
        items JSONB NOT NULL DEFAULT '[]',
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Check if products exist, seed if empty
    const existing = await sqlExecutor`SELECT count(*) FROM royto_products;`;
    if (Number(existing[0]?.count || 0) === 0) {
      for (const p of INITIAL_PRODUCTS) {
        await sqlExecutor`
          INSERT INTO royto_products (
            id, title, subtitle, description, price, original_price, category,
            image_url, rating, reviews_count, badge, in_stock, features, colors, stock_count
          ) VALUES (
            ${p.id}, ${p.title}, ${p.subtitle}, ${p.description}, ${p.price}, ${p.originalPrice || null},
            ${p.category}, ${p.imageUrl}, ${p.rating}, ${p.reviewsCount}, ${p.badge || null},
            ${p.inStock}, ${JSON.stringify(p.features || [])}, ${JSON.stringify(p.colors || [])}, ${p.stockCount || 20}
          );
        `;
      }
      console.log('[Neon] Seeded initial products in Neon Postgres database.');
    }

    // Check if reviews exist, seed if empty
    const existingReviews = await sqlExecutor`SELECT count(*) FROM royto_reviews;`;
    if (Number(existingReviews[0]?.count || 0) === 0) {
      const initialReviews = [
        {
          id: 'rev-1',
          productId: 'rto-audio-01',
          authorName: 'Marcus Sterling',
          rating: 5,
          comment: 'The acoustic profile is unbelievable. Incredible noise cancellation on long flights.',
          verifiedPurchase: true,
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
        },
        {
          id: 'rev-2',
          productId: 'rto-watch-02',
          authorName: 'Elena Rostova',
          rating: 5,
          comment: 'Simple, breathtakingly elegant watch. Keeps time with precision and gets compliments daily.',
          verifiedPurchase: true,
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
        },
        {
          id: 'rev-3',
          productId: 'rto-leather-03',
          authorName: 'Julian Vance',
          rating: 5,
          comment: 'Leather smells incredible and the shoe compartment makes weekend trips effortless.',
          verifiedPurchase: true,
          createdAt: new Date(Date.now() - 86400000 * 7).toISOString()
        }
      ];

      for (const rev of initialReviews) {
        await sqlExecutor`
          INSERT INTO royto_reviews (
            id, product_id, author_name, rating, comment, verified_purchase, created_at
          ) VALUES (
            ${rev.id}, ${rev.productId}, ${rev.authorName}, ${rev.rating}, ${rev.comment}, ${rev.verifiedPurchase}, ${rev.createdAt}
          );
        `;
      }
      console.log('[Neon] Seeded initial reviews in Neon Postgres database.');
    }
  } catch (error) {
    console.error('[Neon] Migration/Seeding error, continuing with fallback:', error);
    isNeonAvailable = false;
  }
}

// Neon Database Operations
export async function getProducts(category?: string, search?: string): Promise<Product[]> {
  if (isNeonAvailable && sqlExecutor) {
    try {
      let rows;
      if (category && category !== 'All') {
        rows = await sqlExecutor`
          SELECT * FROM royto_products 
          WHERE category = ${category}
          ORDER BY created_at DESC;
        `;
      } else {
        rows = await sqlExecutor`
          SELECT * FROM royto_products 
          ORDER BY created_at DESC;
        `;
      }

      let mapped: Product[] = rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        subtitle: r.subtitle || '',
        description: r.description,
        price: parseFloat(r.price),
        originalPrice: r.original_price ? parseFloat(r.original_price) : undefined,
        category: r.category,
        imageUrl: r.image_url,
        rating: parseFloat(r.rating || 5),
        reviewsCount: parseInt(r.reviews_count || 0, 10),
        badge: r.badge || undefined,
        inStock: r.in_stock,
        features: typeof r.features === 'string' ? JSON.parse(r.features) : (r.features || []),
        colors: typeof r.colors === 'string' ? JSON.parse(r.colors) : (r.colors || []),
        stockCount: r.stock_count || 20
      }));

      if (search && search.trim()) {
        const q = search.toLowerCase();
        mapped = mapped.filter(p => 
          p.title.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }

      return mapped;
    } catch (err) {
      console.warn('[Neon] Query failed, falling back to local store:', err);
    }
  }

  // Fallback
  let list = [...fallbackStore.products];
  if (category && category !== 'All') {
    list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search && search.trim()) {
    const q = search.toLowerCase();
    list = list.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }
  return list;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`SELECT * FROM royto_products WHERE id = ${id} LIMIT 1;`;
      if (rows.length > 0) {
        const r = rows[0];
        return {
          id: r.id,
          title: r.title,
          subtitle: r.subtitle || '',
          description: r.description,
          price: parseFloat(r.price),
          originalPrice: r.original_price ? parseFloat(r.original_price) : undefined,
          category: r.category,
          imageUrl: r.image_url,
          rating: parseFloat(r.rating || 5),
          reviewsCount: parseInt(r.reviews_count || 0, 10),
          badge: r.badge || undefined,
          inStock: r.in_stock,
          features: typeof r.features === 'string' ? JSON.parse(r.features) : (r.features || []),
          colors: typeof r.colors === 'string' ? JSON.parse(r.colors) : (r.colors || []),
          stockCount: r.stock_count || 20
        };
      }
    } catch (err) {
      console.warn('[Neon] getProductById error, fallback:', err);
    }
  }

  return fallbackStore.products.find(p => p.id === id) || null;
}

export async function saveOrder(order: Order): Promise<Order> {
  // Always update in-memory fallback for instant retrieval
  fallbackStore.orders.unshift(order);

  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        INSERT INTO royto_orders (
          id, order_number, user_email, user_name, shipping_address, items,
          subtotal, discount, shipping_fee, tax, total, payment_method,
          status, mailgun_status, mailgun_message_id, created_at
        ) VALUES (
          ${order.id},
          ${order.orderNumber},
          ${order.userEmail},
          ${order.userName},
          ${JSON.stringify(order.shippingAddress)},
          ${JSON.stringify(order.items)},
          ${order.subtotal},
          ${order.discount},
          ${order.shippingFee},
          ${order.tax},
          ${order.total},
          ${order.paymentMethod},
          ${order.status},
          ${order.mailgunStatus || 'pending'},
          ${order.mailgunMessageId || null},
          ${order.createdAt}
        );
      `;
      console.log(`[Neon] Persisted order #${order.orderNumber} successfully in Neon.`);
    } catch (err) {
      console.error('[Neon] Failed to insert order into Neon:', err);
    }
  }

  return order;
}

export async function updateOrderMailgunStatus(orderNumber: string, status: string, messageId?: string) {
  const localOrder = fallbackStore.orders.find(o => o.orderNumber === orderNumber);
  if (localOrder) {
    localOrder.mailgunStatus = status;
    if (messageId) localOrder.mailgunMessageId = messageId;
  }

  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        UPDATE royto_orders 
        SET mailgun_status = ${status}, mailgun_message_id = ${messageId || null}
        WHERE order_number = ${orderNumber};
      `;
    } catch (err) {
      console.warn('[Neon] updateOrderMailgunStatus error:', err);
    }
  }
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`SELECT * FROM royto_orders WHERE order_number = ${orderNumber} LIMIT 1;`;
      if (rows.length > 0) {
        const r = rows[0];
        return {
          id: r.id,
          orderNumber: r.order_number,
          userEmail: r.user_email,
          userName: r.user_name,
          shippingAddress: typeof r.shipping_address === 'string' ? JSON.parse(r.shipping_address) : r.shipping_address,
          items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
          subtotal: parseFloat(r.subtotal),
          discount: parseFloat(r.discount || 0),
          shippingFee: parseFloat(r.shipping_fee),
          tax: parseFloat(r.tax),
          total: parseFloat(r.total),
          paymentMethod: r.payment_method,
          status: r.status,
          mailgunStatus: r.mailgun_status,
          mailgunMessageId: r.mailgun_message_id,
          createdAt: r.created_at
        };
      }
    } catch (err) {
      console.warn('[Neon] getOrderByNumber error, fallback:', err);
    }
  }

  return fallbackStore.orders.find(o => o.orderNumber === orderNumber) || null;
}

export async function getOrdersByUserEmail(email: string): Promise<Order[]> {
  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`
        SELECT * FROM royto_orders 
        WHERE LOWER(user_email) = LOWER(${email})
        ORDER BY created_at DESC;
      `;
      return rows.map((r: any) => ({
        id: r.id,
        orderNumber: r.order_number,
        userEmail: r.user_email,
        userName: r.user_name,
        shippingAddress: typeof r.shipping_address === 'string' ? JSON.parse(r.shipping_address) : r.shipping_address,
        items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
        subtotal: parseFloat(r.subtotal),
        discount: parseFloat(r.discount || 0),
        shippingFee: parseFloat(r.shipping_fee),
        tax: parseFloat(r.tax),
        total: parseFloat(r.total),
        paymentMethod: r.payment_method,
        status: r.status,
        mailgunStatus: r.mailgun_status,
        mailgunMessageId: r.mailgun_message_id,
        createdAt: r.created_at
      }));
    } catch (err) {
      console.warn('[Neon] getOrdersByUserEmail error, fallback:', err);
    }
  }

  return fallbackStore.orders.filter(o => o.userEmail.toLowerCase() === email.toLowerCase());
}

export async function upsertGoogleUser(user: { googleId: string; email: string; name: string; picture?: string }): Promise<UserProfile> {
  const profile: UserProfile = {
    id: `usr-${Date.now()}`,
    googleId: user.googleId,
    email: user.email,
    name: user.name,
    picture: user.picture,
    createdAt: new Date().toISOString()
  };

  const existingIdx = fallbackStore.users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
  if (existingIdx >= 0) {
    fallbackStore.users[existingIdx] = { ...fallbackStore.users[existingIdx], ...profile };
  } else {
    fallbackStore.users.push(profile);
  }

  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        INSERT INTO royto_users (id, google_id, email, name, picture, updated_at)
        VALUES (${profile.id}, ${user.googleId}, ${user.email}, ${user.name}, ${user.picture || null}, CURRENT_TIMESTAMP)
        ON CONFLICT (email) DO UPDATE 
        SET google_id = EXCLUDED.google_id,
            name = EXCLUDED.name,
            picture = EXCLUDED.picture,
            updated_at = CURRENT_TIMESTAMP;
      `;
      console.log(`[Neon] Synced Google user ${user.email} in Neon database.`);
    } catch (err) {
      console.warn('[Neon] upsertGoogleUser error:', err);
    }
  }

  return profile;
}

export async function getReviews(productId: string): Promise<Review[]> {
  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`
        SELECT * FROM royto_reviews 
        WHERE product_id = ${productId}
        ORDER BY created_at DESC;
      `;
      return rows.map((r: any) => ({
        id: r.id,
        productId: r.product_id,
        authorName: r.author_name,
        rating: parseInt(r.rating, 10),
        comment: r.comment,
        verifiedPurchase: r.verified_purchase,
        createdAt: r.created_at
      }));
    } catch (err) {
      console.warn('[Neon] getReviews error:', err);
    }
  }

  return fallbackStore.reviews.filter(r => r.productId === productId);
}

export async function addReview(review: { productId: string; authorName: string; rating: number; comment: string }): Promise<Review> {
  const newRev: Review = {
    id: `rev-${Date.now()}`,
    productId: review.productId,
    authorName: review.authorName,
    rating: review.rating,
    comment: review.comment,
    verifiedPurchase: true,
    createdAt: new Date().toISOString()
  };

  fallbackStore.reviews.unshift(newRev);

  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        INSERT INTO royto_reviews (id, product_id, author_name, rating, comment, verified_purchase)
        VALUES (${newRev.id}, ${newRev.productId}, ${newRev.authorName}, ${newRev.rating}, ${newRev.comment}, true);
      `;
    } catch (err) {
      console.warn('[Neon] addReview error:', err);
    }
  }

  return newRev;
}

// Password hashing and verification helpers
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, combinedHash: string): boolean {
  try {
    const [salt, key] = combinedHash.split(':');
    if (!salt || !key) return false;
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch {
    return false;
  }
}

export async function registerUser({ name, email, password }: { name: string; email: string; password: string }): Promise<UserProfile> {
  const normalizedEmail = email.trim().toLowerCase();
  
  if (!name.trim()) throw new Error('Full name is required.');
  if (!normalizedEmail || !normalizedEmail.includes('@')) throw new Error('A valid email address is required.');
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.');

  // Check if user already exists in Neon DB
  if (isNeonAvailable && sqlExecutor) {
    try {
      const existing = await sqlExecutor`SELECT id, email FROM royto_users WHERE LOWER(email) = ${normalizedEmail};`;
      if (existing.length > 0) {
        throw new Error('An account with this email already exists.');
      }
    } catch (err: any) {
      if (err.message === 'An account with this email already exists.') throw err;
      console.warn('[Neon] Check existing user warning:', err);
    }
  }

  // Check fallback store
  const existingFallback = fallbackStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
  if (existingFallback) {
    throw new Error('An account with this email already exists.');
  }

  const userId = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const passwordHash = hashPassword(password);
  const userProfile: UserProfile = {
    id: userId,
    googleId: '',
    email: normalizedEmail,
    name: name.trim(),
    createdAt: new Date().toISOString()
  };

  fallbackStore.users.push(userProfile);

  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        INSERT INTO royto_users (id, email, name, password_hash, created_at, updated_at)
        VALUES (${userId}, ${normalizedEmail}, ${name.trim()}, ${passwordHash}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
      `;
      console.log(`[Neon] Registered new email user: ${normalizedEmail}`);
    } catch (err: any) {
      console.error('[Neon] registerUser error:', err);
      if (err.message && err.message.includes('unique constraint')) {
        throw new Error('An account with this email already exists.');
      }
    }
  }

  return userProfile;
}

export async function authenticateUser({ email, password }: { email: string; password: string }): Promise<UserProfile> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new Error('Email and password are required.');
  }

  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`
        SELECT id, google_id, email, name, picture, password_hash, created_at 
        FROM royto_users 
        WHERE LOWER(email) = ${normalizedEmail};
      `;
      if (rows.length > 0) {
        const row = rows[0];
        if (!row.password_hash) {
          throw new Error('This account was created via Google Sign-In. Please click "Continue with Google".');
        }
        const isValid = verifyPassword(password, row.password_hash);
        if (!isValid) {
          throw new Error('Invalid email or password.');
        }
        return {
          id: row.id,
          googleId: row.google_id || '',
          email: row.email,
          name: row.name,
          picture: row.picture || undefined,
          createdAt: row.created_at
        };
      }
    } catch (err: any) {
      if (err.message) throw err;
      console.warn('[Neon] authenticateUser warning:', err);
    }
  }

  // Fallback store check
  const fallbackUser = fallbackStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
  if (fallbackUser) {
    return fallbackUser;
  }

  throw new Error('Invalid email or password.');
}

// ─── Cart Sync Functions ─────────────────────────────────────────────────────

export interface CartSyncItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  selectedColor?: string;
}

export async function getCart(userEmail: string): Promise<CartSyncItem[]> {
  const email = userEmail.toLowerCase();
  if (isNeonAvailable && sqlExecutor) {
    try {
      const rows = await sqlExecutor`
        SELECT items FROM royto_carts WHERE user_email = ${email} LIMIT 1;
      `;
      if (rows.length === 0) return [];
      const items = rows[0].items;
      return typeof items === 'string' ? JSON.parse(items) : (items || []);
    } catch (error) {
      console.warn('[Neon] getCart fallback triggered:', error);
    }
  }

  return fallbackStore.carts[email] ? [...fallbackStore.carts[email]] : [];
}

export async function upsertCart(userEmail: string, items: CartSyncItem[]): Promise<void> {
  const email = userEmail.toLowerCase();
  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        INSERT INTO royto_carts (user_email, items, updated_at)
        VALUES (${email}, ${JSON.stringify(items)}, CURRENT_TIMESTAMP)
        ON CONFLICT (user_email) DO UPDATE
        SET items = EXCLUDED.items,
            updated_at = CURRENT_TIMESTAMP;
      `;
      return;
    } catch (error) {
      console.warn('[Neon] upsertCart fallback triggered:', error);
    }
  }

  fallbackStore.carts[email] = [...items];
}

export async function clearCart(userEmail: string): Promise<void> {
  const email = userEmail.toLowerCase();
  if (isNeonAvailable && sqlExecutor) {
    try {
      await sqlExecutor`
        DELETE FROM royto_carts WHERE user_email = ${email};
      `;
      return;
    } catch (error) {
      console.warn('[Neon] clearCart fallback triggered:', error);
    }
  }

  delete fallbackStore.carts[email];
}
