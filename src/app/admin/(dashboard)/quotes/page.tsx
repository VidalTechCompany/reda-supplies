import { getAdminQuoteRequests } from "@/lib/admin/data";
import { QuotesManager } from "@/components/admin/quotes-manager";

export const metadata = { title: "Quote requests" };

export default async function AdminQuotesPage() {
  const quotes = await getAdminQuoteRequests();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Quote requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review requested products, set approved prices, assign staff and track status.
        </p>
      </div>
      <QuotesManager quotes={quotes} />
    </div>
  );
}