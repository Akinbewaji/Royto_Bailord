import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, CartItem } from '../api/client';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeFromCart: (productId: string, selectedColor?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedColor?: string) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
  itemsCount: number;
  subtotal: number;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const cartStorageKey = (email: string | null) =>
  email ? `royto_cart:${email.toLowerCase()}` : 'royto_cart';

function isCartItemList(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.every(item =>
    item && typeof item.productId === 'string' &&
    typeof item.title === 'string' &&
    typeof item.price === 'number' &&
    typeof item.quantity === 'number' &&
    typeof item.imageUrl === 'string'
  );
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const activeEmailRef = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const refreshingRef = useRef(false);
  const itemsRef = useRef(items);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  itemsRef.current = items;

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(cartStorageKey(user?.email || null), JSON.stringify(items))
      .catch(error => console.warn('Could not persist cart:', error));
  }, [isHydrated, items, user?.email]);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    const email = user?.email || null;
    activeEmailRef.current = email;
    dirtyRef.current = false;
    setItems([]);
    setIsHydrated(false);

    if (!email) {
      // Cart features are account-only: guests keep an empty cart until they sign in.
      setIsLoading(false);
      AsyncStorage.removeItem(cartStorageKey(null))
        .catch(error => console.warn('Could not clear guest cart:', error))
        .finally(() => {
          if (!cancelled) setIsHydrated(true);
        });
      return () => { cancelled = true; };
    }

    setIsLoading(true);
    API.getCart(email)
      .then(({ items: cloudItems }) => {
        if (cancelled) return;
        setItems(cloudItems);
        setIsHydrated(true);
      })
      .catch(error => {
        console.warn('Could not sync cart from the Royto website:', error);
        if (cancelled) return;
        AsyncStorage.getItem(cartStorageKey(email))
          .then(saved => {
            if (cancelled || !saved) return;
            try {
              const parsed: unknown = JSON.parse(saved);
              if (!isCartItemList(parsed)) throw new Error('Cached cart has an invalid format.');
              setItems(parsed);
            } catch (cacheError) {
              console.warn('Could not restore cached account cart:', cacheError);
            }
          })
          .catch(cacheError => console.warn('Could not read cached account cart:', cacheError))
          .finally(() => {
            if (!cancelled) setIsHydrated(true);
          });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [authLoading, user?.email]);

  const refreshCart = useCallback(async () => {
    const email = activeEmailRef.current;
    if (!email || !isHydrated || dirtyRef.current || savingRef.current || refreshingRef.current) return;

    refreshingRef.current = true;
    try {
      const { items: cloudItems } = await API.getCart(email);
      if (activeEmailRef.current !== email || dirtyRef.current || savingRef.current) return;
      const cloudSnapshot = JSON.stringify(cloudItems);
      if (JSON.stringify(itemsRef.current) !== cloudSnapshot) {
        setItems(cloudItems);
      }
    } catch (error) {
      console.warn('Could not refresh the Royto cart:', error);
    } finally {
      refreshingRef.current = false;
    }
  }, [isHydrated]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') void refreshCart();
    }, 500);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') void refreshCart();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [refreshCart]);

  useEffect(() => {
    const email = activeEmailRef.current;
    if (!email || !isHydrated || !dirtyRef.current) return;

    const timer = setTimeout(() => {
      savingRef.current = true;
      saveQueueRef.current = saveQueueRef.current
        .then(async () => {
          if (activeEmailRef.current !== email) return;
          const latestItems = itemsRef.current;
          await API.saveCart(email, latestItems);
          if (activeEmailRef.current === email && JSON.stringify(itemsRef.current) === JSON.stringify(latestItems)) {
            dirtyRef.current = false;
          }
        })
        .catch(error => console.warn('Could not save cart to the Royto website:', error))
        .finally(() => { savingRef.current = false; });
    }, 300);

    return () => clearTimeout(timer);
  }, [isHydrated, items]);

  const addToCart = useCallback((product: Omit<CartItem, 'quantity'>, quantity = 1) => {
    dirtyRef.current = true;
    setItems(prev => {
      const idx = prev.findIndex(
        item => item.productId === product.productId && item.selectedColor === product.selectedColor
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
        return copy;
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string, selectedColor?: string) => {
    dirtyRef.current = true;
    setItems(prev => prev.filter(item =>
      !(item.productId === productId && item.selectedColor === selectedColor)
    ));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number, selectedColor?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedColor);
      return;
    }
    dirtyRef.current = true;
    setItems(prev => prev.map(item =>
      item.productId === productId && item.selectedColor === selectedColor
        ? { ...item, quantity }
        : item
    ));
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    dirtyRef.current = true;
    setItems([]);
  }, []);

  const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      refreshCart, itemsCount, subtotal, isLoading,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
