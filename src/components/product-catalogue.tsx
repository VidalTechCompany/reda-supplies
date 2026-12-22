"use client";

import { Suspense, lazy, useMemo, useState } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, type Seedling, type SeedlingCategory } from "@/lib/data";

const ProductCard = lazy(() =>
  import("@/components/product-card").then((mod) => ({ default: mod.ProductCard }))
);

function ProductCardSkeleton() {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden border-border/60 bg-card animate-pulse">
      <div className="aspect-[4/3] bg-muted" />
      <div className="flex flex-1 flex-col p-3 sm:p-4 space-y-2">
        <div className="h-4 w-3/4 bg-muted rounded" />
        <div className="h-3 w-1/2 bg-muted rounded" />
        <div className="h-6 w-20 bg-muted rounded mt-auto" />
      </div>
    </div>
  );
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export function ProductCatalogue({ products }: { products: Seedling[] }) {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as SeedlingCategory | null) ?? "all";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<SeedlingCategory | "all">(initialCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortValue>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let items = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (inStockOnly && !product.inStock) return false;
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.categoryLabel.toLowerCase().includes(term) ||
        product.shortDescription.toLowerCase().includes(term)
      );
    });

    items = [...items];
    switch (sort) {
      case "price-asc":
        items.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        items.sort((a, b) => b.price - a.price);
        break;
      case "name":
        items.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        break;
      default:
        items.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return items;
  }, [products, search, category, inStockOnly, sort]);

  const activeFilterCount =
    (category !== "all" ? 1 : 0) + (inStockOnly ? 1 : 0) + (sort !== "featured" ? 1 : 0);

  const clearAll = () => {
    setSearch("");
    setCategory("all");
    setInStockOnly(false);
    setSort("featured");
  };

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Catalogue</p>
              <h1 className="text-fluid-section mt-1 font-bold tracking-tight">Shop seedlings</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {filtered.length} seedling{filtered.length !== 1 ? "s" : ""} available
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search seedlings…"
                  aria-label="Search seedlings"
                  className="h-11 pl-9 pr-9"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-11 shrink-0 gap-2 px-3"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="catalogue-filters"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          </div>

          <div
            id="catalogue-filters"
            className={filtersOpen ? "mt-4 space-y-3" : "mt-4 hidden space-y-3 lg:block"}
          >
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={
                  category === "all"
                    ? "min-h-[40px] shrink-0 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                    : "min-h-[40px] shrink-0 rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground"
                }
              >
                All
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  className={
                    category === item.value
                      ? "min-h-[40px] shrink-0 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                      : "min-h-[40px] shrink-0 rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground"
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-h-[40px] items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) => setInStockOnly(event.target.checked)}
                  className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                />
                In stock only
              </label>

              <label className="flex min-h-[40px] items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground">
                Sort
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortValue)}
                  className="h-8 rounded-md bg-transparent pr-1 text-xs font-semibold text-foreground focus:outline-none"
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="min-h-[40px] rounded-full px-3 text-xs font-semibold text-success"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
              <p className="font-semibold">No seedlings match your filters</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Try a different search or clear the filters to see the full catalogue.
              </p>
              <Button variant="outline" className="mt-4" onClick={clearAll}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product, index) => (
                <ErrorBoundary key={product.id} fallback={<ProductCardSkeleton />}>
                  <Suspense fallback={<ProductCardSkeleton />}>
                    <ProductCard seedling={product} priority={index < 2} />
                  </Suspense>
                </ErrorBoundary>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}