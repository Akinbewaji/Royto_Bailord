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

export interface CartItem {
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
  items: CartItem[];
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
  createdAt?: string;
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
