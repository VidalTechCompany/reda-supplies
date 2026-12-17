import { getLookups } from "@/lib/master/data";
import { ImportWizard } from "@/components/admin/master/import-wizard";

export const metadata = { title: "Bulk Import" };

export default async function ImportPage() {
  const lookups = await getLookups();
  return <ImportWizard lookups={lookups} />;
}