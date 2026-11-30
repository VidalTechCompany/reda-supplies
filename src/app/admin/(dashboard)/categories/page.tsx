import Link from "next/link";
import { ArrowRight, Tags } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/data";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const products = await getProducts();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Categories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Categories are defined in the catalogue and applied to each product.
        </p>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {CATEGORIES.map((category) => {
          const count = products.filter((product) => product.category === category.value).length;
          return (
            <li key={category.value}>
              <Link
                href={`/admin/products`}
                className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 hover:border-reda-growth/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-reda-soft text-reda-primary">
                  <Tags className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{category.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {count} product{count !== 1 ? "s" : ""} · /{category.value}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}