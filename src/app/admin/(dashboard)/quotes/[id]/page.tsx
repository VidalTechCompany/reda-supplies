import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getQuoteDetail, getAdminProfiles } from "@/lib/admin/data";
import { QuoteDetailView } from "@/components/admin/quote-detail";

export const metadata = { title: "Quote request" };

export default async function AdminQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [detail, profiles] = await Promise.all([getQuoteDetail(id), getAdminProfiles()]);
  if (!detail) notFound();

  return (
    <div className="space-y-4">
      <Link href="/admin/quotes" className="inline-flex items-center gap-1 text-xs font-semibold text-reda-growth">
        <ChevronLeft className="h-4 w-4" />
        Back to quote requests
      </Link>
      <QuoteDetailView detail={detail} profiles={profiles} />
    </div>
  );
}