import { Suspense, lazy } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserWithRBAC, isSuperAdmin } from "@/lib/rbac/auth";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "vidal@redasupplies.com";

const UnifiedAdminShell = lazy(() =>
  import("@/components/admin/unified-admin-shell").then((mod) => ({ default: mod.UnifiedAdminShell }))
);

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
      <ErrorBoundary fallback={<ShellSkeleton />}>
        <Suspense fallback={<ShellSkeleton />}>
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
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary fallback={<ShellSkeleton />}>
      <Suspense fallback={<ShellSkeleton />}>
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
      </Suspense>
    </ErrorBoundary>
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

function ShellSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-border bg-card lg:block animate-pulse">
        <div className="h-14 w-full bg-muted" />
        <div className="p-4 space-y-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-10 bg-muted rounded" />)}
        </div>
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-card px-3 lg:px-6 animate-pulse">
          <div className="h-8 w-48 bg-muted rounded" />
          <div className="h-9 w-32 bg-muted rounded" />
        </header>
        <main className="mx-auto max-w-[1400px] px-3 py-4 pb-safe sm:px-5 lg:px-6 lg:py-5">
          <div className="h-64 w-full bg-muted rounded" />
        </main>
      </div>
    </div>
  );
}
