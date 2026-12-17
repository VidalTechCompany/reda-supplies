import { getSuppliers } from "@/lib/master/data";
import { SimpleMasterManager, type MasterField } from "@/components/admin/master/simple-master-manager";
import { saveSupplierAction, deleteSupplierAction } from "../actions";
import type { Supplier } from "@/lib/master/types";

export const metadata = { title: "Suppliers" };

const FIELDS: MasterField[] = [
  { name: "name", label: "Supplier name", type: "text", required: true },
  { name: "phone", label: "Phone", type: "text" },
  { name: "email", label: "Email", type: "text" },
  { name: "active", label: "Active", type: "boolean" },
];

export default async function SuppliersPage() {
  const rows = await getSuppliers();
  return (
    <SimpleMasterManager<Supplier>
      entity="supplier"
      title="Suppliers"
      description="Manage the supplier directory used across the item master."
      fields={FIELDS}
      rows={rows}
      nameKey="name"
      save={saveSupplierAction}
      remove={deleteSupplierAction}
    />
  );
}