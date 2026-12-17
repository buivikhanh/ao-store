import { createContext, useState, useCallback, useEffect, useMemo } from 'react';

export const CartContext = createContext();

const STORAGE_KEY = 'cart';

function readStoredCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// The cart lives in localStorage so guests keep it across reloads; the server prices the order at checkout.
export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);
  const [promo, setPromo] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId, quantity) => {
      if (quantity <= 0) {
        removeItem(productId);
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setPromo(null);
  }, []);

  const value = useMemo(
    () => ({
      items,
      promo,
      setPromo,
      total: items.reduce(
        (sum, item) => sum + (item.discount_price || item.price) * item.quantity,
        0
      ),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      itemCount: items.length,
    }),
    [items, promo, addItem, removeItem, updateQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
