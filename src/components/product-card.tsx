"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Seedling } from "@/lib/data";
import { formatKES } from "@/lib/data";
import { useCart } from "@/components/cart-provider";
import { toast } from "@/components/ui/toast";

interface ProductCardProps {
  seedling: Seedling;
  showAddToCart?: boolean;
  priority?: boolean;
}

export function ProductCard({ seedling, showAddToCart = true, priority = false }: ProductCardProps) {
  const { addItem } = useCart();

  const handleAddToCart = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!seedling.inStock) {
      toast.error("Currently out of stock", { description: "Send us an enquiry and we will notify you when it is ready." });
      return;
    }
    addItem(seedling);
    toast.success(`${seedling.name} added to cart`);
  };

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden border-border/60 bg-card transition-all duration-300">
      <Link href={`/products/${seedling.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-reda-soft">
        <Image
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={seedling.image}
          alt={seedling.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
        />
        {!seedling.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-sm">
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-reda-primary">
              Out of stock
            </span>
          </div>
        )}
        {seedling.categoryLabel && (
          <span className="category-badge">{seedling.categoryLabel}</span>
        )}
        {seedling.newArrival && <span className="new-badge">New</span>}
        {seedling.bestseller && <span className="bestseller-badge">Bestseller</span>}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Link href={`/products/${seedling.slug}`} className="min-h-[44px]">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{seedling.name}</h3>
        </Link>

        <div className="mt-auto pt-2">
          <div className="price-wrapper">
            <span className="price-current">{formatKES(seedling.price)}</span>
            {seedling.oldPrice && <span className="price-old">{formatKES(seedling.oldPrice)}</span>}
          </div>

          {showAddToCart && (
            <Button
              variant="outline"
              size="sm"
              className="mt-2 h-10 w-full border-reda-primary/25 font-medium text-reda-primary hover:bg-reda-soft"
              onClick={handleAddToCart}
              disabled={!seedling.inStock}
              aria-label={`Add ${seedling.name} to cart`}
            >
              {seedling.inStock ? (
                <>
                  <Plus className="mr-1.5 h-4 w-4" />
                  Add to cart
                </>
              ) : (
                <>
                  <ShoppingBag className="mr-1.5 h-4 w-4" />
                  Enquire
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}