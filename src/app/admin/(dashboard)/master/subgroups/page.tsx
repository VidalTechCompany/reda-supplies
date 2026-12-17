import { getSubgroups, getDivisions } from "@/lib/master/data";
import { SimpleMasterManager, type MasterField } from "@/components/admin/master/simple-master-manager";
import { saveSubgroupAction, deleteSubgroupAction } from "../actions";
import type { Subgroup } from "@/lib/master/types";

export const metadata = { title: "Subgroups" };

export default async function SubgroupsPage() {
  const [rows, divisions] = await Promise.all([getSubgroups(), getDivisions()]);
  const fields: MasterField[] = [
    { name: "name", label: "Subgroup name", type: "text", required: true },
    {
      name: "division_id",
      label: "Division",
      type: "select",
      options: divisions.map((d) => ({ value: d.code, label: d.name })),
    },
    { name: "active", label: "Active", type: "boolean" },
  ];
  return (
    <SimpleMasterManager<Subgroup>
      entity="subgroup"
      title="Subgroups"
      description="Subgroups are internal classifications, kept separate from website divisions."
      fields={fields}
      rows={rows}
      nameKey="name"
      save={saveSubgroupAction}
      remove={deleteSubgroupAction}
    />
  );
}