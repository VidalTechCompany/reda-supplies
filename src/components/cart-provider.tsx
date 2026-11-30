"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartItem, Seedling } from "@/lib/data";

interface CartContextType {
  items: CartItem[];
  addItem: (seedling: Seedling) => void;
  removeItem: (seedlingId: string) => void;
  updateQuantity: (seedlingId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((seedling: Seedling) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.seedling.id === seedling.id);
      if (existing) {
        return prev.map((i) =>
          i.seedling.id === seedling.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { seedling, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((seedlingId: string) => {
    setItems((prev) => prev.filter((i) => i.seedling.id !== seedlingId));
  }, []);

  const updateQuantity = useCallback((seedlingId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.seedling.id === seedlingId ? { ...i, quantity } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.seedling.price * i.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal }),
    [items, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
