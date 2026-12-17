import { getTaxCodes } from "@/lib/master/data";
import { SimpleMasterManager, type MasterField } from "@/components/admin/master/simple-master-manager";
import { saveTaxCodeAction, deleteTaxCodeAction } from "../actions";
import type { TaxCode } from "@/lib/master/types";

export const metadata = { title: "Tax Codes" };

const FIELDS: MasterField[] = [
  { name: "code", label: "Tax code", type: "text", required: true, placeholder: "e.g. 16" },
  { name: "name", label: "Name", type: "text", placeholder: "e.g. Standard rate" },
  { name: "rate", label: "Rate (%)", type: "number", step: "0.01" },
  { name: "active", label: "Active", type: "boolean" },
];

export default async function TaxCodesPage() {
  const rows = await getTaxCodes();
  return (
    <SimpleMasterManager<TaxCode>
      entity="tax code"
      title="Tax Codes"
      description="Imported tax codes are preserved as reference codes without assuming their meaning."
      fields={FIELDS}
      rows={rows}
      nameKey="code"
      save={saveTaxCodeAction}
      remove={deleteTaxCodeAction}
    />
  );
}