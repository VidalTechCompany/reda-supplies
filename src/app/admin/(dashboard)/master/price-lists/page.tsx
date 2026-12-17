import { getPriceLists } from "@/lib/master/data";
import { SimpleMasterManager, type MasterField } from "@/components/admin/master/simple-master-manager";
import { savePriceListAction, deletePriceListAction } from "../actions";
import type { PriceList } from "@/lib/master/types";

export const metadata = { title: "Price Lists" };

const FIELDS: MasterField[] = [
  { name: "code", label: "Code", type: "text", required: true, placeholder: "e.g. RETAIL" },
  { name: "name", label: "Name", type: "text", required: true },
  { name: "description", label: "Description", type: "text" },
  { name: "active", label: "Active", type: "boolean" },
];

export default async function PriceListsPage() {
  const rows = await getPriceLists();
  return (
    <SimpleMasterManager<PriceList>
      entity="price list"
      title="Price Lists"
      description="Separate price lists for retail, wholesale and institutional pricing."
      fields={FIELDS}
      rows={rows}
      nameKey="code"
      save={savePriceListAction}
      remove={deletePriceListAction}
    />
  );
}