import { getAdminProducts } from "@/lib/admin/data";
import { ProductsManager } from "@/components/admin/products-manager";

export const metadata = { title: "Products" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const [products, params] = await Promise.all([getAdminProducts(), searchParams]);
  return <ProductsManager products={products} startNew={params.new === "1"} />;
}