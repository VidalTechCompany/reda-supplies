import UnifiedAdminLayout from "@/components/admin/unified-admin-gate";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <UnifiedAdminLayout>{children}</UnifiedAdminLayout>;
}
