import { describe, expect, it } from "vitest";
import {
  cartItemCount,
  cartReducer,
  cartSubtotal,
  cartToRequestItems,
  clampQuantity,
  createLine,
  lineKey,
  parseCartSnapshot,
} from "@/lib/cart";
import type { Seedling } from "@/lib/data";

function seedling(overrides: Partial<Seedling> = {}): Seedling {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Hass Avocado Seedling",
    slug: "hass-avocado-seedling",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    description: "",
    shortDescription: "",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 100,
    inStock: true,
    featured: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-01-01",
    ...overrides,
  };
}

describe("cartReducer", () => {
  it("adds a new line", () => {
    const state = cartReducer([], { type: "add", seedling: seedling() });
    expect(state).toHaveLength(1);
    expect(state[0].quantity).toBe(1);
    expect(state[0].variant).toBe("6 inch");
    expect(state[0].unit).toBe("seedling");
  });

  it("merges duplicate product/variant lines instead of duplicating", () => {
    let state = cartReducer([], { type: "add", seedling: seedling() });
    state = cartReducer(state, { type: "add", seedling: seedling() });
    state = cartReducer(state, { type: "add", seedling: seedling(), quantity: 3 });
    expect(state).toHaveLength(1);
    expect(state[0].quantity).toBe(5);
  });

  it("keeps different variants as separate lines", () => {
    const product = seedling({ variants: ["5 inch", "8 inch"] });
    let state = cartReducer([], { type: "add", seedling: product, variant: "5 inch" });
    state = cartReducer(state, { type: "add", seedling: product, variant: "8 inch" });
    expect(state).toHaveLength(2);
    expect(state.map((line) => line.variant).sort()).toEqual(["5 inch", "8 inch"]);
  });

  it("removes a specific variant line only", () => {
    const product = seedling({ variants: ["5 inch", "8 inch"] });
    let state = cartReducer([], { type: "add", seedling: product, variant: "5 inch" });
    state = cartReducer(state, { type: "add", seedling: product, variant: "8 inch" });
    state = cartReducer(state, { type: "remove", id: product.id, variant: "5 inch" });
    expect(state).toHaveLength(1);
    expect(state[0].variant).toBe("8 inch");
  });

  it("increments and decrements within bounds", () => {
    let state = cartReducer([], { type: "add", seedling: seedling() });
    state = cartReducer(state, { type: "increment", id: state[0].id, variant: state[0].variant });
    expect(state[0].quantity).toBe(2);
    state = cartReducer(state, { type: "decrement", id: state[0].id, variant: state[0].variant });
    expect(state[0].quantity).toBe(1);
    // Cannot go below the minimum order quantity via decrement.
    state = cartReducer(state, { type: "decrement", id: state[0].id, variant: state[0].variant });
    expect(state[0].quantity).toBe(1);
  });

  it("enforces minimum order quantity", () => {
    const product = seedling({ minOrderQty: 5 });
    const state = cartReducer([], { type: "add", seedling: product, quantity: 1 });
    expect(state[0].quantity).toBe(5);
  });

  it("clears the cart", () => {
    let state = cartReducer([], { type: "add", seedling: seedling() });
    state = cartReducer(state, { type: "clear" });
    expect(state).toHaveLength(0);
  });

  it("marks availability per line key", () => {
    let state = cartReducer([], { type: "add", seedling: seedling() });
    const key = lineKey(state[0].id, state[0].variant);
    state = cartReducer(state, { type: "setAvailability", availability: { [key]: "out-of-stock" } });
    expect(state[0].unavailableReason).toBe("out-of-stock");
    expect(state[0].inStock).toBe(false);
  });
});

describe("selectors", () => {
  it("computes item count and subtotal", () => {
    let state = cartReducer([], { type: "add", seedling: seedling(), quantity: 2 });
    state = cartReducer(state, {
      type: "add",
      seedling: seedling({ id: "22222222-2222-4222-8222-222222222222", price: 100 }),
      quantity: 3,
    });
    expect(cartItemCount(state)).toBe(5);
    expect(cartSubtotal(state)).toBe(2 * 250 + 3 * 100);
  });

  it("maps lines to request items without prices", () => {
    const state = cartReducer([], { type: "add", seedling: seedling(), quantity: 4 });
    const items = cartToRequestItems(state);
    expect(items).toEqual([{ id: state[0].id, variant: state[0].variant, quantity: 4 }]);
    expect(items[0]).not.toHaveProperty("price");
  });
});

describe("persistence", () => {
  it("parses a valid snapshot", () => {
    const line = createLine(seedling(), undefined, 2);
    const parsed = parseCartSnapshot(JSON.stringify([line]));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].quantity).toBe(2);
  });

  it("returns empty for corrupt storage", () => {
    expect(parseCartSnapshot("not json")).toEqual([]);
    expect(parseCartSnapshot(null)).toEqual([]);
  });

  it("clamps restored quantities to the minimum", () => {
    const line = { ...createLine(seedling({ minOrderQty: 3 })), quantity: 1 };
    const parsed = parseCartSnapshot(JSON.stringify([line]));
    expect(parsed[0].quantity).toBe(3);
  });
});

describe("clampQuantity", () => {
  it("clamps to min and max", () => {
    expect(clampQuantity(0, 5)).toBe(5);
    expect(clampQuantity(-3, 1)).toBe(1);
    expect(clampQuantity(2_000_000, 1)).toBe(1_000_000);
    expect(clampQuantity(Number.NaN, 2)).toBe(2);
  });
});