import { listItems, getLookups } from "@/lib/master/data";
import { ItemsManager } from "@/components/admin/master/items-manager";

export const metadata = { title: "Item Master" };

export default async function ItemsPage() {
  const [items, lookups] = await Promise.all([listItems(), getLookups()]);
  return <ItemsManager items={items} lookups={lookups} />;
}