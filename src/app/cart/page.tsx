"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { formatKES } from "@/lib/data";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, subtotal, itemCount } = useCart();

  const summary = items
    .map((item) => `${item.quantity} × ${item.seedling.name}`)
    .join(", ");

  const quoteHref = `/quote?items=${encodeURIComponent(summary)}`;
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hello Reda Supplies, I would like a quote for: ${summary}.`,
  )}`;

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-fluid-section font-bold tracking-tight">Your selection</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review the seedlings you have added, then send the list to our team for a quote.
          </p>
        </div>
      </section>

      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {itemCount === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-14 text-center">
              <p className="font-semibold">Your selection is empty</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                Browse the catalogue and add the seedlings you need.
              </p>
              <Button asChild className="mt-4">
                <Link href="/products">Browse seedlings</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li
                      key={item.seedling.id}
                      className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-reda-soft">
                        <Image
                          src={item.seedling.image}
                          alt={item.seedling.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.seedling.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatKES(item.seedling.price)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.seedling.id, Math.max(0, item.quantity - 1))}
                          aria-label={`Decrease ${item.seedling.name} quantity`}
                          className="touch-target flex items-center justify-center rounded-lg border border-border"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.seedling.id, item.quantity + 1)}
                          aria-label={`Increase ${item.seedling.name} quantity`}
                          className="touch-target flex items-center justify-center rounded-lg border border-border"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.seedling.id)}
                          aria-label={`Remove ${item.seedling.name}`}
                          className="touch-target flex items-center justify-center rounded-lg text-muted-foreground"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={clearCart}
                  className="mt-3 min-h-[40px] text-sm font-medium text-destructive"
                >
                  Clear selection
                </button>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-border/70 bg-card p-4">
                  <h2 className="text-sm font-semibold">Summary</h2>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {itemCount} item{itemCount !== 1 ? "s" : ""}
                    </span>
                    <span className="font-semibold">{formatKES(subtotal)}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Delivery is confirmed in your quote based on your location and order size.
                  </p>
                  <Button asChild className="mt-4 w-full">
                    <Link href={quoteHref}>Request a quote for this list</Link>
                  </Button>
                  <Button asChild variant="outline" className="mt-2 w-full">
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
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