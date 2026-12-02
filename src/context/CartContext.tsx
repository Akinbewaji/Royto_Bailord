import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { CartItem, Product } from '../types.ts';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: string) => void;
  removeFromCart: (productId: string, selectedColor?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedColor?: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  promoCode: string;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  itemsCount: number;
  freeShippingThreshold: number;
  amountForFreeShipping: number;
  /** Manually trigger a pull from the cloud cart */
  syncFromCloud: (email: string) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

/** Debounce helper */
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('royto_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string>('');
  // Track currently logged-in user email so we can sync
  const userEmailRef = useRef<string | null>(null);
  const hasLocalChangesRef = useRef(false);
  const latestItemsRef = useRef(items);
  latestItemsRef.current = items;

  // Persist locally on every items change
  useEffect(() => {
    try {
      localStorage.setItem('royto_cart', JSON.stringify(items));
    } catch (e) {
      console.warn('Could not save cart:', e);
    }
  }, [items]);

  // Debounced items for cloud push (300ms)
  const debouncedItems = useDebounce(items, 300);

  // Push cart to cloud whenever debounced items change and user is logged in
  useEffect(() => {
    const email = userEmailRef.current;
    if (!email || !hasLocalChangesRef.current) return;
    const snapshot = JSON.stringify(debouncedItems);
    fetch(`/api/cart/${encodeURIComponent(email)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: debouncedItems }),
    })
      .then(async response => {
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `Cart save failed (${response.status}).`);
        }
        if (userEmailRef.current === email && JSON.stringify(latestItemsRef.current) === snapshot) {
          hasLocalChangesRef.current = false;
        }
      })
      .catch(error => console.warn('Could not sync cart with Bailord:', error));
  }, [debouncedItems]);

  // Keep signed-in browsers in sync with carts changed on other devices.
  useEffect(() => {
    const interval = setInterval(() => {
      const email = userEmailRef.current;
      if (!email || hasLocalChangesRef.current) return;
      fetch(`/api/cart/${encodeURIComponent(email)}`)
        .then(async response => {
          if (!response.ok) throw new Error(`Cart refresh failed (${response.status}).`);
          return response.json();
        })
        .then(data => {
          if (Array.isArray(data.items)) {
            if (userEmailRef.current !== email || hasLocalChangesRef.current) return;
            setItems(prev => {
              const cloudStr = JSON.stringify(data.items);
              const localStr = JSON.stringify(prev);
              return cloudStr !== localStr ? data.items : prev;
            });
          }
        })
        .catch(error => console.warn('Could not refresh cart from Bailord:', error));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Listen for auth changes via storage events (cross-tab) and custom events
  useEffect(() => {
    const handleAuthChange = (user: { email?: string } | null) => {
      userEmailRef.current = user?.email || null;
      hasLocalChangesRef.current = false;
      if (user?.email) {
        void syncFromCloud(user.email);
      } else {
        setItems([]);
        localStorage.removeItem('royto_cart');
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'royto_user') {
        try {
          const user = e.newValue ? JSON.parse(e.newValue) : null;
          handleAuthChange(user);
        } catch (error) {
          console.warn('Could not process Bailord account change:', error);
        }
      }
    };
    const onAuthChange = (e: Event) => {
      handleAuthChange((e as CustomEvent<{ email?: string } | null>).detail);
    };
    // Bootstrap from current localStorage
    try {
      const saved = localStorage.getItem('royto_user');
      if (saved) {
        const u = JSON.parse(saved);
        if (u?.email) {
          userEmailRef.current = u.email;
          syncFromCloud(u.email);
        }
      }
    } catch { /* ignore */ }

    window.addEventListener('storage', onStorage);
    window.addEventListener('royto-auth-change', onAuthChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('royto-auth-change', onAuthChange);
    };
  }, []);

  const syncFromCloud = useCallback(async (email: string) => {
    userEmailRef.current = email;
    try {
      const res = await fetch(`/api/cart/${encodeURIComponent(email)}`);
      if (!res.ok) throw new Error(`Cart fetch failed (${res.status}).`);
      const data = await res.json();
      if (userEmailRef.current !== email || hasLocalChangesRef.current || !Array.isArray(data.items)) return;
      if (data.items.length > 0) {
        setItems(data.items);
      } else if (latestItemsRef.current.length > 0) {
        hasLocalChangesRef.current = true;
        setItems([...latestItemsRef.current]);
      }
    } catch (error) {
      console.warn('Could not sync cart from Bailord:', error);
    }
  }, []);

  const addToCart = (product: Product, quantity = 1, selectedColor?: string) => {
    hasLocalChangesRef.current = true;
    setItems(prev => {
      const existingIdx = prev.findIndex(
        i => i.productId === product.id && i.selectedColor === selectedColor
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], quantity: copy[existingIdx].quantity + quantity };
        return copy;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            title: product.title,
            price: product.price,
            quantity,
            imageUrl: product.imageUrl,
            selectedColor: selectedColor || (product.colors ? product.colors[0] : undefined),
          },
        ];
      }
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, selectedColor?: string) => {
    hasLocalChangesRef.current = true;
    setItems(prev => prev.filter(i => !(i.productId === productId && i.selectedColor === selectedColor)));
  };

  const updateQuantity = (productId: string, quantity: number, selectedColor?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedColor);
      return;
    }
    hasLocalChangesRef.current = true;
    setItems(prev =>
      prev.map(i => {
        if (i.productId === productId && i.selectedColor === selectedColor) {
          return { ...i, quantity };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    hasLocalChangesRef.current = true;
    setItems([]);
    setPromoCode('');
    localStorage.removeItem('royto_cart');
    // Also clear cloud cart
  };

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'BAILORD15' || clean === 'ROYTO15') {
      setPromoCode('BAILORD15');
      return { success: true, message: '15% Discount applied successfully!' };
    }
    if (clean === 'WELCOME20') {
      setPromoCode('WELCOME20');
      return { success: true, message: '20% Welcome privilege applied!' };
    }
    return { success: false, message: 'Invalid promotional code. Try BAILORD15' };
  };

  const removePromoCode = () => {
    setPromoCode('');
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  if (promoCode === 'BAILORD15' || promoCode === 'ROYTO15') {
    discount = Math.round(subtotal * 0.15 * 100) / 100;
  } else if (promoCode === 'WELCOME20') {
    discount = Math.round(subtotal * 0.20 * 100) / 100;
  }

  const freeShippingThreshold = 150;
  const taxableSubtotal = Math.max(0, subtotal - discount);
  const shippingFee = (subtotal === 0 || taxableSubtotal >= freeShippingThreshold) ? 0 : 15;
  const amountForFreeShipping = Math.max(0, freeShippingThreshold - taxableSubtotal);
  const tax = Math.round(taxableSubtotal * 0.08 * 100) / 100;
  const total = Math.round((taxableSubtotal + shippingFee + tax) * 100) / 100;
  const itemsCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        promoCode,
        applyPromoCode,
        removePromoCode,
        subtotal,
        discount,
        shippingFee,
        tax,
        total,
        itemsCount,
        freeShippingThreshold,
        amountForFreeShipping,
        syncFromCloud,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
