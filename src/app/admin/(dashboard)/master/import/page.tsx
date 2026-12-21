import { Suspense } from "react";
import dynamic from "next/dynamic";
import { getLookups } from "@/lib/master/data";

export const metadata = { title: "Bulk Import" };

const ImportWizard = dynamic(
  () => import("@/components/admin/master/import-wizard").then((mod) => mod.ImportWizard),
  {
    loading: () => <ImportSkeleton />,
  },
);

function ImportSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-3/4 bg-muted rounded"></div>
      <div className="h-4 w-full bg-muted rounded my-2"></div>
      <div className="grid gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-muted rounded"></div>
        ))}
      </div>
      <div className="h-32 bg-muted rounded"></div>
    </div>
  );
}

export default async function ImportPage() {
  const lookups = await getLookups();
  return (
    <Suspense fallback={<ImportSkeleton />}>
      <ImportWizard lookups={lookups} />
    </Suspense>
  );
}
