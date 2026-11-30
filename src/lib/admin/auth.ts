import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminRole = "admin" | "staff";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function getAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    const role = (profile?.role as AdminRole | undefined) ?? null;
    if (!role || (role !== "admin" && role !== "staff")) return null;

    return {
      id: user.id,
      email: user.email ?? "",
      name: profile?.full_name || user.email?.split("@")[0] || "Staff",
      role,
    };
  } catch {
    return null;
  }
}

export async function requireAdminUser(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireAdminRole(roles: AdminRole[]): Promise<AdminUser> {
  const user = await requireAdminUser();
  if (!roles.includes(user.role)) redirect("/admin");
  return user;
}