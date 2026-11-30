/**
 * Pure cart logic: types, reducer, persistence and derived selectors.
 * Kept framework-free so it can be unit tested without React or a DOM.
 *
 * A cart line is uniquely identified by product id + variant. Adding the same
 * product/variant merges quantities instead of creating a duplicate line.
 */

import {
  DEFAULT_MIN_ORDER_QTY,
  DEFAULT_UNIT,
  STANDARD_VARIANT,
  type CartLine,
  type Seedling,
} from "@/lib/data";

export const CART_STORAGE_KEY = "reda:cart:v1";
export const MAX_QUANTITY = 1_000_000;

export type CartAction =
  | { type: "hydrate"; lines: CartLine[] }
  | { type: "add"; seedling: Seedling; variant?: string; quantity?: number }
  | { type: "remove"; id: string; variant: string }
  | { type: "setQuantity"; id: string; variant: string; quantity: number }
  | { type: "increment"; id: string; variant: string; amount?: number }
  | { type: "decrement"; id: string; variant: string; amount?: number }
  | { type: "clear" }
  | { type: "setAvailability"; availability: Record<string, CartLine["unavailableReason"] | undefined> };

/** Stable identity for a product/variant pair. */
export function lineKey(id: string, variant: string): string {
  return `${id}::${variant}`;
}

export function resolveVariant(seedling: Seedling, variant?: string): string {
  if (variant && variant.trim()) return variant.trim();
  if (seedling.variants && seedling.variants.length > 0) return seedling.variants[0];
  if (seedling.potSize && seedling.potSize.trim() && seedling.potSize.trim() !== "—") return seedling.potSize.trim();
  return STANDARD_VARIANT;
}

export function clampQuantity(quantity: number, min = DEFAULT_MIN_ORDER_QTY): number {
  if (!Number.isFinite(quantity)) return min;
  const stepped = Math.floor(quantity);
  return Math.min(MAX_QUANTITY, Math.max(min, stepped));
}

export function createLine(seedling: Seedling, variant?: string, quantity = 1): CartLine {
  const resolvedVariant = resolveVariant(seedling, variant);
  const minOrderQty = Math.max(DEFAULT_MIN_ORDER_QTY, seedling.minOrderQty ?? DEFAULT_MIN_ORDER_QTY);
  return {
    id: seedling.id,
    slug: seedling.slug,
    name: seedling.name,
    variant: resolvedVariant,
    unit: seedling.unit ?? DEFAULT_UNIT,
    price: seedling.price,
    image: seedling.image,
    quantity: clampQuantity(quantity, minOrderQty),
    minOrderQty,
    inStock: seedling.inStock,
  };
}

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "hydrate":
      return action.lines;

    case "add": {
      const line = createLine(action.seedling, action.variant, action.quantity ?? 1);
      const key = lineKey(line.id, line.variant);
      const existing = state.find((item) => lineKey(item.id, item.variant) === key);
      if (existing) {
        return state.map((item) =>
          lineKey(item.id, item.variant) === key
            ? { ...item, quantity: clampQuantity(item.quantity + line.quantity, item.minOrderQty) }
            : item,
        );
      }
      return [...state, line];
    }

    case "remove":
      return state.filter((item) => lineKey(item.id, item.variant) !== lineKey(action.id, action.variant));

    case "setQuantity":
      return state
        .map((item) =>
          lineKey(item.id, item.variant) === lineKey(action.id, action.variant)
            ? { ...item, quantity: clampQuantity(action.quantity, item.minOrderQty) }
            : item,
        )
        .filter((item) => item.quantity > 0);

    case "increment":
      return state.map((item) =>
        lineKey(item.id, item.variant) === lineKey(action.id, action.variant)
          ? { ...item, quantity: clampQuantity(item.quantity + (action.amount ?? 1), item.minOrderQty) }
          : item,
      );

    case "decrement": {
      const amount = action.amount ?? 1;
      return state
        .map((item) => {
          if (lineKey(item.id, item.variant) !== lineKey(action.id, action.variant)) return item;
          const next = item.quantity - amount;
          // Never drop below the minimum order quantity silently; clamp instead.
          return { ...item, quantity: clampQuantity(next, item.minOrderQty) };
        })
        .filter((item) => item.quantity > 0);
    }

    case "clear":
      return [];

    case "setAvailability":
      return state.map((item) => {
        const key = lineKey(item.id, item.variant);
        if (!(key in action.availability)) return item;
        const reason = action.availability[key];
        return { ...item, unavailableReason: reason, inStock: reason === undefined };
      });

    default:
      return state;
  }
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function cartHasUnavailable(lines: CartLine[]): boolean {
  return lines.some((line) => line.unavailableReason !== undefined || !line.inStock);
}

export function cartHasBelowMin(lines: CartLine[]): boolean {
  return lines.some((line) => line.quantity < line.minOrderQty);
}

export interface CartSnapshotItem {
  id: string;
  variant: string;
  quantity: number;
}

/** Minimal, non-sensitive payload sent to the server for re-validation. */
export function cartToRequestItems(lines: CartLine[]): CartSnapshotItem[] {
  return lines.map((line) => ({ id: line.id, variant: line.variant, quantity: line.quantity }));
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.id === "string" &&
    typeof line.variant === "string" &&
    typeof line.quantity === "number" &&
    Number.isFinite(line.quantity)
  );
}

/** Defensive parse of persisted state — never trust localStorage contents. */
export function parseCartSnapshot(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCartLine).map((line) => ({
      ...line,
      quantity: clampQuantity(line.quantity, line.minOrderQty ?? DEFAULT_MIN_ORDER_QTY),
      minOrderQty: Math.max(DEFAULT_MIN_ORDER_QTY, line.minOrderQty ?? DEFAULT_MIN_ORDER_QTY),
      unit: line.unit ?? DEFAULT_UNIT,
      inStock: line.inStock ?? true,
    }));
  } catch {
    return [];
  }
}

export function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    return parseCartSnapshot(window.localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage full or blocked — cart still works in memory */
  }
}