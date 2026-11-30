import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";

export default async function PrintLayout({ children }: { children: React.ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return <div className="min-h-screen bg-white text-black">{children}</div>;
}