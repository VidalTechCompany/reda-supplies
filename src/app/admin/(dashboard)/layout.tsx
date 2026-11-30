import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/admin-shell";

function GateFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-reda-soft border-t-reda-growth" />
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>
      {children}
    </AdminShell>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<GateFallback />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}