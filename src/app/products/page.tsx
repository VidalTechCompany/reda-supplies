import { Suspense } from "react";
import { getProducts } from "@/lib/catalog";
import { ProductCatalogue } from "@/components/product-catalogue";

export const metadata = {
  title: "Products",
  description:
    "Browse the full Reda Supplies catalogue: grafted fruit trees, indigenous trees, hedges, indoor plants, herbs, vegetables and flowers.",
};

export const dynamic = "force-dynamic";

function CatalogueSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-48 animate-pulse rounded bg-accent" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-64 animate-pulse rounded-xl bg-accent" />
        ))}
      </div>
    </div>
  );
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <Suspense fallback={<CatalogueSkeleton />}>
      <ProductCatalogue products={products} />
    </Suspense>
  );
}