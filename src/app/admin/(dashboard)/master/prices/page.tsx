import { listPriceRows, getLookups, getItemUomOptions } from "@/lib/master/data";
import { PricesManager } from "@/components/admin/master/prices-manager";

export const metadata = { title: "Price Master" };

export default async function PricesPage() {
  const [rows, lookups, itemUomOptions] = await Promise.all([
    listPriceRows(),
    getLookups(),
    getItemUomOptions(),
  ]);
  return <PricesManager rows={rows} lookups={lookups} itemUomOptions={itemUomOptions} />;
}