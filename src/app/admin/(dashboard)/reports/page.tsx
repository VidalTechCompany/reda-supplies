import { getAdminEnquiries, getAdminProducts } from "@/lib/admin/data";
import { ReportsCharts } from "@/components/admin/reports-charts";

export const metadata = { title: "Reports" };

export default async function AdminReportsPage() {
  const [products, enquiries] = await Promise.all([getAdminProducts(), getAdminEnquiries()]);

  const categoryCounts = new Map<string, number>();
  for (const product of products) {
    categoryCounts.set(product.category, (categoryCounts.get(product.category) ?? 0) + 1);
  }
  const categoryData = Array.from(categoryCounts.entries()).map(([name, value]) => ({ name, value }));

  const statusCounts = new Map<string, number>();
  for (const enquiry of enquiries) {
    statusCounts.set(enquiry.status, (statusCounts.get(enquiry.status) ?? 0) + 1);
  }
  const statusData = Array.from(statusCounts.entries()).map(([name, value]) => ({ name, value }));

  const totalStock = products.reduce((sum, product) => sum + product.stock_quantity, 0);
  const published = products.filter((product) => product.status === "published").length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">A snapshot of catalogue and enquiry activity.</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Published products", value: published },
          { label: "Total stock", value: totalStock },
          { label: "Enquiries (latest 100)", value: enquiries.length },
          { label: "New enquiries", value: enquiries.filter((item) => item.status === "new").length },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-border/70 bg-card p-4">
            <p className="text-2xl font-bold leading-none">{card.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.label}</p>
          </div>
        ))}
      </div>

      {products.length === 0 && enquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
          No data to chart yet.
        </div>
      ) : (
        <ReportsCharts categoryData={categoryData} statusData={statusData} />
      )}
    </div>
  );
}