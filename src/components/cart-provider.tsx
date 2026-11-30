"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import type { CartLine, Seedling } from "@/lib/data";
import {
  cartItemCount,
  cartReducer,
  cartSubtotal,
  lineKey,
  loadCart,
  saveCart,
  type CartAction,
} from "@/lib/cart";

interface CartContextType {
  items: CartLine[];
  /** True once the persisted cart has been restored (avoids SSR mismatch). */
  hydrated: boolean;
  addItem: (seedling: Seedling, variant?: string, quantity?: number) => void;
  removeItem: (id: string, variant?: string) => void;
  updateQuantity: (id: string, quantity: number, variant?: string) => void;
  increment: (id: string, variant?: string, amount?: number) => void;
  decrement: (id: string, variant?: string, amount?: number) => void;
  clearCart: () => void;
  setAvailability: (availability: Record<string, CartLine["unavailableReason"] | undefined>) => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const [hydrated, setHydrated] = useState(false);

  // Restore the persisted cart once, after mount (keeps SSR markup stable).
  useEffect(() => {
    dispatch({ type: "hydrate", lines: loadCart() });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration flag
    setHydrated(true);
  }, []);

  // Persist on every change, but only after hydration to avoid clobbering storage.
  useEffect(() => {
    if (!hydrated) return;
    saveCart(items);
  }, [items, hydrated]);

  const addItem = useCallback((seedling: Seedling, variant?: string, quantity = 1) => {
    dispatch({ type: "add", seedling, variant, quantity } satisfies CartAction);
  }, []);

  const removeItem = useCallback((id: string, variant?: string) => {
    dispatch({ type: "remove", id, variant: variant ?? "" });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number, variant?: string) => {
    dispatch({ type: "setQuantity", id, variant: variant ?? "", quantity });
  }, []);

  const increment = useCallback((id: string, variant?: string, amount = 1) => {
    dispatch({ type: "increment", id, variant: variant ?? "", amount });
  }, []);

  const decrement = useCallback((id: string, variant?: string, amount = 1) => {
    dispatch({ type: "decrement", id, variant: variant ?? "", amount });
  }, []);

  const clearCart = useCallback(() => dispatch({ type: "clear" }), []);

  const setAvailability = useCallback(
    (availability: Record<string, CartLine["unavailableReason"] | undefined>) =>
      dispatch({ type: "setAvailability", availability }),
    [],
  );

  const itemCount = useMemo(() => cartItemCount(items), [items]);
  const subtotal = useMemo(() => cartSubtotal(items), [items]);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      hydrated,
      addItem,
      removeItem,
      updateQuantity,
      increment,
      decrement,
      clearCart,
      setAvailability,
      itemCount,
      subtotal,
    }),
    [items, hydrated, addItem, removeItem, updateQuantity, increment, decrement, clearCart, setAvailability, itemCount, subtotal],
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

export { lineKey };