import { getAdminProducts } from "@/lib/admin/data";
import { ProductsManager, type ProductFilters } from "@/components/admin/products-manager";

export const metadata = { title: "Products" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; group?: string; availability?: string; category?: string; q?: string }>;
}) {
  const [products, params] = await Promise.all([getAdminProducts(), searchParams]);
  const filters: ProductFilters = {
    group: params.group,
    availability: params.availability,
    category: params.category,
    q: params.q,
  };
  return (
    <ProductsManager
      products={products}
      startNew={params.new === "1"}
      initialFilters={filters}
    />
  );
}