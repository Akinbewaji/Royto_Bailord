const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://royto-stores.vercel.app')
  .replace(/\/+$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  const contentType = response.headers.get('content-type') || '';

  let data: any;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    // Non-JSON response (e.g. HTML error page) — extract text for diagnostics
    const text = await response.text();
    data = { error: `Unexpected response (${response.status}): ${text.slice(0, 200)}` };
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status}).`);
  }

  return data as T;
}

export const API = {
  base: API_BASE_URL,

  // Auth
  login: (email: string, password: string) =>
    request<{ user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<{ user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    }),

  // Google OAuth
  getGoogleAuthUrl: (state: string, redirectUri: string) =>
    request<{ url: string; redirectUri: string }>(
      `/api/auth/google/url?state=${encodeURIComponent(state)}&redirect_uri=${encodeURIComponent(redirectUri)}`
    ),

  exchangeGoogleCode: (code: string, redirectUri: string) =>
    request<{ user: UserProfile }>('/api/auth/google/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: redirectUri }),
    }),

  // Products
  getProducts: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    return request<{ products: Product[] }>(`/api/products?${params.toString()}`);
  },

  getProduct: (id: string) =>
    request<{ product: Product; reviews: unknown[] }>(`/api/products/${encodeURIComponent(id)}`),

  // Cart sync
  getCart: (email: string) =>
    request<{ items: CartItem[] }>(`/api/cart/${encodeURIComponent(email)}`),

  saveCart: (email: string, items: CartItem[]) =>
    request<{ success: boolean }>(`/api/cart/${encodeURIComponent(email)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    }),

  clearCart: (email: string) =>
    request<{ success: boolean }>(`/api/cart/${encodeURIComponent(email)}`, {
      method: 'DELETE',
    }),

  // Orders
  getOrdersByEmail: (email: string) =>
    request<{ orders: unknown[] }>(`/api/orders/user/${encodeURIComponent(email)}`),
};

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  selectedColor?: string;
}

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

export interface UserProfile {
  id: string;
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  createdAt: string;
}
