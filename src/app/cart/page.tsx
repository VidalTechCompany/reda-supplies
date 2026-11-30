"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Loader2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { formatKES } from "@/lib/data";
import { lineKey } from "@/lib/cart";
import { checkCartAvailability } from "@/app/actions/quotation";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

const REASON_LABEL: Record<string, string> = {
  unpublished: "No longer available",
  "out-of-stock": "Out of stock",
  "insufficient-stock": "Not enough stock",
};

export default function CartPage() {
  const { items, hydrated, removeItem, updateQuantity, increment, decrement, clearCart, setAvailability, subtotal, itemCount } =
    useCart();
  const [checking, setChecking] = useState(false);

  const requestKey = useMemo(
    () => items.map((item) => `${item.id}:${item.quantity}`).join("|"),
    [items],
  );

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show a loading state while re-checking
    setChecking(true);
    checkCartAvailability(items.map((item) => ({ id: item.id, quantity: item.quantity })))
      .then((map) => {
        if (!active) return;
        const availability: Record<string, "unpublished" | "out-of-stock" | "insufficient-stock" | undefined> = {};
        for (const item of items) {
          availability[lineKey(item.id, item.variant)] = map[item.id];
        }
        setAvailability(availability);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, hydrated, setAvailability]);

  const summary = items
    .map((item) => `${item.quantity} × ${item.name}${item.variant !== "Standard" ? ` (${item.variant})` : ""}`)
    .join(", ");
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hello Reda Supplies, I would like a quote for: ${summary}.`,
  )}`;

  const hasUnavailable = items.some((item) => item.unavailableReason || !item.inStock);
  const hasBelowMin = items.some((item) => item.quantity < item.minOrderQty);
  const canSubmit = items.length > 0 && !hasUnavailable && !hasBelowMin && !checking;

  if (!hydrated) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-reda-growth" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-fluid-section font-bold tracking-tight">Your cart</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your seedlings and quantities, then send one quotation request to our team.
          </p>
        </div>
      </section>

      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {itemCount === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-reda-soft text-reda-primary">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <p className="mt-3 font-semibold">Your cart is empty</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                Browse the catalogue and add the seedlings you need.
              </p>
              <Button asChild className="mt-4">
                <Link href="/products">Continue shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <ul className="space-y-2">
                  {items.map((item) => {
                    const key = lineKey(item.id, item.variant);
                    const unavailable = item.unavailableReason || (!item.inStock ? "out-of-stock" : undefined);
                    return (
                      <li
                        key={key}
                        className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-3"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-reda-soft">
                          <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.variant !== "Standard" ? `${item.variant} · ` : ""}
                            {formatKES(item.price)} / {item.unit}
                          </p>
                          {unavailable ? (
                            <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-destructive">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {REASON_LABEL[unavailable] ?? "Unavailable"}
                            </p>
                          ) : (
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {item.quantity} {item.unit}
                              {item.quantity !== 1 ? "s" : ""}
                            </p>
                          )}
                          {item.minOrderQty > 1 && item.quantity < item.minOrderQty && (
                            <p className="mt-1 text-[11px] font-semibold text-warning">
                              Minimum order {item.minOrderQty} {item.unit}s
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => decrement(item.id, item.variant)}
                              disabled={item.quantity <= item.minOrderQty}
                              aria-label={`Decrease ${item.name} quantity`}
                              className="touch-target flex items-center justify-center rounded-lg border border-border disabled:opacity-40"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <input
                              value={item.quantity}
                              onChange={(event) => {
                                const next = Number(event.target.value.replace(/\D/g, ""));
                                updateQuantity(item.id, Number.isFinite(next) ? next : item.minOrderQty, item.variant);
                              }}
                              inputMode="numeric"
                              aria-label={`${item.name} quantity`}
                              className="h-11 w-14 rounded-lg border border-input bg-background text-center text-sm font-medium"
                            />
                            <button
                              type="button"
                              onClick={() => increment(item.id, item.variant)}
                              aria-label={`Increase ${item.name} quantity`}
                              className="touch-target flex items-center justify-center rounded-lg border border-border"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">{formatKES(item.price * item.quantity)}</span>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id, item.variant)}
                              aria-label={`Remove ${item.name}`}
                              className="touch-target flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 flex items-center justify-between">
                  <Link href="/products" className="text-sm font-medium text-reda-growth">
                    Continue shopping
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="min-h-[40px] text-sm font-medium text-destructive"
                  >
                    Clear cart
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-border/70 bg-card p-4 lg:sticky lg:top-24">
                  <h2 className="text-sm font-semibold">Summary</h2>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {itemCount} item{itemCount !== 1 ? "s" : ""}
                    </span>
                    <span className="font-semibold">{formatKES(subtotal)}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Final pricing and delivery are confirmed in your quote. Prices shown are indicative.
                  </p>

                  {hasUnavailable && (
                    <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                      Remove unavailable items before requesting a quote.
                    </p>
                  )}
                  {hasBelowMin && (
                    <p className="mt-3 rounded-lg bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
                      Some items are below the minimum order quantity.
                    </p>
                  )}

                  {canSubmit ? (
                    <Button asChild className="mt-4 w-full">
                      <Link href="/quote">
                        Request a quotation
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  ) : (
                    <Button className="mt-4 w-full" disabled>
                      {checking ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Checking availability…
                        </>
                      ) : (
                        "Update your cart to continue"
                      )}
                    </Button>
                  )}

                  <Button asChild variant="outline" className="mt-2 w-full">
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Send list on WhatsApp
                    </a>
                  </Button>
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    Or call{" "}
                    <a href={`tel:${CONTACT.phonePrimary}`} className="font-medium text-reda-growth">
                      {CONTACT.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}