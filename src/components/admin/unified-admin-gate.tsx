import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserWithRBAC, isSuperAdmin } from "@/lib/rbac/auth";
import { UnifiedAdminShell } from "@/components/admin/unified-admin-shell";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "vidal@redasupplies.com";

async function UnifiedAdminGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUserWithRBAC();

  if (!user) {
    redirect("/admin/login");
  }

  // Auto-bootstrap SUPER_ADMIN for the designated user on first access
  if (user.email === SUPER_ADMIN_EMAIL && !isSuperAdmin(user)) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (siteUrl) {
      await fetch(`${siteUrl}/api/admin/system/bootstrap`, { method: "POST" });
    }
    // Re-fetch user to get updated roles
    const updatedUser = await getCurrentUserWithRBAC();
    return (
      <UnifiedAdminShell
        user={{
          id: updatedUser!.id,
          name: updatedUser!.profile?.full_name ?? updatedUser!.email ?? "User",
          email: updatedUser!.email,
          role: "SUPER_ADMIN",
          isSuperAdmin: true,
        }}
      >
        {children}
      </UnifiedAdminShell>
    );
  }

  return (
    <UnifiedAdminShell
      user={{
        id: user.id,
        name: user.profile?.full_name ?? user.email ?? "User",
        email: user.email,
        role: user.roles.some((r) => r.code === "SUPER_ADMIN") ? "SUPER_ADMIN" : (user.profile?.role ?? "staff"),
        isSuperAdmin: isSuperAdmin(user),
      }}
    >
      {children}
    </UnifiedAdminShell>
  );
}

export default function UnifiedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<GateFallback />}>
      <UnifiedAdminGate>{children}</UnifiedAdminGate>
    </Suspense>
  );
}

function GateFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
    </div>
  );
}
