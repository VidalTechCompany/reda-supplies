"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(6, "Enter your password"),
});

type SignInState = { error?: string };

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "vidal@redasupplies.com";

async function autoAssignSuperAdmin(userId: string, userEmail: string) {
  const supabase = await createServerSupabaseClient();
  if (userEmail !== SUPER_ADMIN_EMAIL) return;

  // Check if SUPER_ADMIN role already assigned
  const { data: existingRole } = await supabase
    .from("user_role_assignments")
    .select(`
      role_id,
      system_roles!inner (code)
    `)
    .eq("user_id", userId)
    .eq("system_roles.code", "SUPER_ADMIN")
    .eq("is_active", true)
    .single();

  if (existingRole) return;

  // Get the SUPER_ADMIN role ID
  const { data: superAdminRole } = await supabase
    .from("system_roles")
    .select("id")
    .eq("code", "SUPER_ADMIN")
    .single();

  if (!superAdminRole) return;

  // Assign SUPER_ADMIN role
  await supabase.from("user_role_assignments").insert({
    user_id: userId,
    role_id: superAdminRole.id,
    assigned_by: userId,
    starts_at: new Date().toISOString(),
  });

  // Assign primary branch (Head Office)
  const { data: headOffice } = await supabase
    .from("branches")
    .select("id")
    .eq("is_head_office", true)
    .eq("is_active", true)
    .single();

  if (headOffice) {
    await supabase.from("user_branch_access").upsert({
      user_id: userId,
      branch_id: headOffice.id,
      access_level: "admin",
      is_primary: true,
      starts_at: new Date().toISOString(),
    }, { onConflict: "user_id,branch_id" });

    await supabase
      .from("profiles")
      .update({ primary_branch_id: headOffice.id, account_status: "active", access_start_date: new Date().toISOString() })
      .eq("id", userId);
  }

  // Assign all divisions to Super Admin
  const divisionCodes = ["TREE_NURSERY", "SEEDLINGS", "FARM_INPUTS"];
  for (const divisionCode of divisionCodes) {
    await supabase.from("user_division_access").upsert({
      user_id: userId,
      division_id: divisionCode,
      access_level: "admin",
      starts_at: new Date().toISOString(),
    }, { onConflict: "user_id,division_id" });
  }

  // Log activity
  await supabase.from("activity_logs").insert({
    actor: userEmail,
    action: "super_admin_bootstrap",
    entity: "user_role",
    entity_id: userId,
    details: { role: "SUPER_ADMIN" },
  });
}

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  if (!isSupabaseConfigured()) {
    return { error: "Admin login is not configured. Set the Supabase environment variables first." };
  }

  const supabase = await createServerSupabaseClient();

  const parsed = schema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: "Invalid email or password." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    await supabase.auth.signOut();
    return { error: "Invalid email or password." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || (profile.role !== "admin" && profile.role !== "staff")) {
    await supabase.auth.signOut();
    return { error: "This account does not have staff access." };
  }

  // Auto-bootstrap SUPER_ADMIN for the designated user (non-fatal if it fails)
  try {
    await autoAssignSuperAdmin(user.id, user.email ?? "");
  } catch {
    // Bootstrap failure should not block login
  }

  // Redirect SUPER_ADMIN to system control centre, regular staff to dashboard
  const isSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
  redirect(isSuperAdmin ? "/admin/system" : "/admin");
}

export async function signOut() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
