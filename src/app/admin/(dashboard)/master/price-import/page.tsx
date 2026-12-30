import { Suspense } from "react";
import dynamic from "next/dynamic";
import { getLookups } from "@/lib/master/data";

export const metadata = { title: "Price List Import" };

const PriceImportWizard = dynamic(
  () => import("@/components/admin/master/price-import-wizard").then((mod) => mod.PriceImportWizard),
  {
    loading: () => <ImportSkeleton />,
  },
);

function ImportSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-8 w-3/4 bg-muted rounded"></div>
      <div className="h-4 w-full bg-muted rounded"></div>
      <div className="grid gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-muted rounded"></div>
        ))}
      </div>
      <div className="h-32 bg-muted rounded"></div>
    </div>
  );
}

export default async function PriceImportPage() {
  const lookups = await getLookups();
  return (
    <Suspense fallback={<ImportSkeleton />}>
      <PriceImportWizard lookups={lookups} />
    </Suspense>
  );
}
