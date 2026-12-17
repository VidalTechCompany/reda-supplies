import { getUoms } from "@/lib/master/data";
import { SimpleMasterManager, type MasterField } from "@/components/admin/master/simple-master-manager";
import { saveUomAction, deleteUomAction } from "../actions";
import type { Uom } from "@/lib/master/types";

export const metadata = { title: "UOM Master" };

export default async function UomsPage() {
  const rows = await getUoms();
  const fields: MasterField[] = [
    { name: "code", label: "UOM code", type: "text", required: true, placeholder: "e.g. KG" },
    { name: "name", label: "UOM name", type: "text", required: true, placeholder: "e.g. Kilogram" },
    { name: "description", label: "Description", type: "text" },
    { name: "allows_decimal", label: "Allows decimal quantity", type: "boolean" },
    {
      name: "base_unit_id",
      label: "Base unit",
      type: "select",
      options: rows.map((u) => ({ value: u.id, label: `${u.code} — ${u.name}` })),
    },
    { name: "active", label: "Active", type: "boolean" },
  ];
  return (
    <SimpleMasterManager<Uom>
      entity="UOM"
      title="UOM Master"
      description="Units of measure are managed independently. No conversion factors are assumed."
      fields={fields}
      rows={rows}
      nameKey="code"
      save={saveUomAction}
      remove={deleteUomAction}
    />
  );
}