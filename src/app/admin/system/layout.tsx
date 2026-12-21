import UnifiedAdminLayout from "@/components/admin/unified-admin-gate";

export default function SystemLayout({ children }: { children: React.ReactNode }) {
  return <UnifiedAdminLayout>{children}</UnifiedAdminLayout>;
}
