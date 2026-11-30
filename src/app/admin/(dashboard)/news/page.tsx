import { getAdminArticles } from "@/lib/admin/data";
import { NewsManager } from "@/components/admin/news-manager";

export const metadata = { title: "News & updates" };

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const [articles, params] = await Promise.all([getAdminArticles(), searchParams]);
  return <NewsManager articles={articles} startNew={params.new === "1"} />;
}