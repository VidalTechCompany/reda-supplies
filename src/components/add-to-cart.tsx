"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useCart } from "@/components/cart-provider";
import { DEFAULT_MIN_ORDER_QTY, type Seedling } from "@/lib/data";

export function AddToCart({ seedling }: { seedling: Seedling }) {
  const { addItem } = useCart();
  const variants = useMemo(() => {
    if (seedling.variants && seedling.variants.length > 0) return seedling.variants;
    return [seedling.potSize?.trim() || "Standard"];
  }, [seedling]);

  const minOrderQty = Math.max(DEFAULT_MIN_ORDER_QTY, seedling.minOrderQty ?? DEFAULT_MIN_ORDER_QTY);
  const [variant, setVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(minOrderQty);
  const [added, setAdded] = useState(false);

  const adjust = (delta: number) => {
    setQuantity((current) => Math.min(1_000_000, Math.max(minOrderQty, current + delta)));
  };

  const handleAdd = () => {
    if (!seedling.inStock) {
      toast.error("Currently out of stock", {
        description: "Send us an enquiry and we will notify you when it is ready.",
      });
      return;
    }
    if (quantity < minOrderQty) {
      toast.error(`Minimum order is ${minOrderQty} ${seedling.unit ?? "seedling"}(s)`);
      return;
    }
    addItem(seedling, variant, quantity);
    setAdded(true);
    toast.success(`${seedling.name} added to cart`, {
      description: `${quantity} ${seedling.unit ?? "seedling"}(s)${variant !== "Standard" ? ` · ${variant}` : ""}`,
    });
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mt-5 rounded-2xl border border-border/70 bg-card p-4">
      {variants.length > 1 && (
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Variant</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setVariant(option)}
                className={
                  variant === option
                    ? "min-h-[40px] rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                    : "min-h-[40px] rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground"
                }
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Quantity</p>
          <div className="mt-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => adjust(-1)}
              disabled={quantity <= minOrderQty}
              aria-label="Decrease quantity"
              className="touch-target flex items-center justify-center rounded-lg border border-border disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value.replace(/\D/g, ""));
                setQuantity(Number.isFinite(next) ? Math.min(1_000_000, Math.max(minOrderQty, next)) : minOrderQty);
              }}
              inputMode="numeric"
              aria-label="Quantity"
              className="h-11 w-16 rounded-lg border border-input bg-background text-center text-sm font-medium"
            />
            <button
              type="button"
              onClick={() => adjust(1)}
              aria-label="Increase quantity"
              className="touch-target flex items-center justify-center rounded-lg border border-border"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {minOrderQty > 1 && (
            <p className="mt-1 text-[11px] text-muted-foreground">
              Minimum {minOrderQty} {seedling.unit ?? "seedling"}(s)
            </p>
          )}
        </div>

        <Button
          type="button"
          size="lg"
          onClick={handleAdd}
          disabled={!seedling.inStock}
          className="h-12 flex-1 text-base sm:flex-none sm:px-6"
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {!seedling.inStock ? "Out of stock" : added ? "Added" : "Add to cart"}
        </Button>
      </div>
    </div>
  );
}