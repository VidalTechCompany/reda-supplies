import { redirect } from "next/navigation";
import { getCurrentUserWithRBAC, isSuperAdmin, isDirector, isDelegatedAdmin } from "@/lib/rbac/auth";

export default async function AdminLandingPage() {
  const user = await getCurrentUserWithRBAC();

  if (!user) {
    redirect("/admin/login");
  }

  if (isSuperAdmin(user)) {
    redirect("/admin/super-admin");
  }
  if (isDirector(user)) {
    redirect("/admin/director");
  }
  if (isDelegatedAdmin(user)) {
    redirect("/admin/operations");
  }

  // Managers and other roles
  const roleCodes = user.roles.map((r) => r.code);
  if (roleCodes.includes("MANAGER")) {
    redirect("/admin/manager");
  }
  if (roleCodes.includes("SALES_REP")) {
    redirect("/admin/sales");
  }
  if (roleCodes.includes("DIGITAL_MARKETER")) {
    redirect("/admin/marketing");
  }
  if (roleCodes.includes("CAMERAMAN")) {
    redirect("/admin/media");
  }
  if (roleCodes.includes("CUSTOMER_CARE")) {
    redirect("/admin/customer-care");
  }
  if (roleCodes.includes("FINANCE_OFFICER")) {
    redirect("/admin/finance");
  }

  // Fallback to overview for users with no recognized role
  redirect("/admin/overview");
}
