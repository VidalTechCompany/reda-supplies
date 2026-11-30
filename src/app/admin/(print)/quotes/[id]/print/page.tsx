import { notFound } from "next/navigation";
import { getQuoteDetail } from "@/lib/admin/data";
import { PrintTrigger } from "@/components/admin/print-trigger";
import { formatKES } from "@/lib/data";
import { CONTACT } from "@/lib/pwa/constants";

export const metadata = { title: "Quotation" };

export default async function QuotePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getQuoteDetail(id);
  if (!detail) notFound();

  const { request, items } = detail;
  const subtotal = items.reduce((sum, item) => sum + (item.approved_price ?? item.unit_price) * item.quantity, 0);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <PrintTrigger />

      <header className="flex items-start justify-between border-b border-black/20 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Reda Supplies</h1>
          <p className="text-xs text-black/70">{CONTACT.location}</p>
          <p className="text-xs text-black/70">
            {CONTACT.phoneDisplay} · {CONTACT.email}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.1em] text-black/60">Quotation</p>
          <p className="font-mono text-sm font-bold">{request.reference}</p>
          <p className="text-xs text-black/60">{new Date(request.created_at).toLocaleDateString()}</p>
        </div>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs uppercase tracking-[0.1em] text-black/60">Prepared for</p>
          <p className="font-semibold">{request.full_name}</p>
          <p>{request.phone}</p>
          {request.email && <p>{request.email}</p>}
          <p>{request.location}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.1em] text-black/60">Status</p>
          <p className="font-semibold">{request.status}</p>
          {request.accepted_at && (
            <p className="text-xs">Accepted {new Date(request.accepted_at).toLocaleDateString()}</p>
          )}
        </div>
      </section>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-black/20 text-left">
            <th className="py-2">Product</th>
            <th className="py-2 text-center">Qty</th>
            <th className="py-2 text-right">Unit price</th>
            <th className="py-2 text-right">Line total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const price = item.approved_price ?? item.unit_price;
            return (
              <tr key={item.id} className="border-b border-black/10">
                <td className="py-2">
                  {item.product_name}
                  {item.variant !== "Standard" ? ` (${item.variant})` : ""}
                </td>
                <td className="py-2 text-center">
                  {item.quantity} {item.unit}
                  {item.quantity !== 1 ? "s" : ""}
                </td>
                <td className="py-2 text-right">{formatKES(price)}</td>
                <td className="py-2 text-right">{formatKES(price * item.quantity)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-4 flex justify-end">
        <div className="w-56">
          <div className="flex justify-between border-b border-black/20 py-1 font-semibold">
            <span>Total</span>
            <span>{formatKES(subtotal)}</span>
          </div>
          <p className="mt-1 text-[11px] text-black/60">Delivery confirmed separately based on location.</p>
        </div>
      </div>

      {request.instructions && (
        <section className="mt-6">
          <p className="text-xs uppercase tracking-[0.1em] text-black/60">Notes</p>
          <p className="whitespace-pre-line text-sm">{request.instructions}</p>
        </section>
      )}

      <footer className="mt-8 border-t border-black/20 pt-4 text-xs text-black/60">
        Thank you for considering Reda Supplies. This quotation is valid for 30 days.
      </footer>
    </div>
  );
}