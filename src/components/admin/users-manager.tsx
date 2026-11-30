"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { setUserRole } from "@/app/admin/actions";
import type { AdminProfile } from "@/lib/admin/data";

export function UsersManager({
  profiles,
  currentUserId,
  canManage,
}: {
  profiles: AdminProfile[];
  currentUserId: string;
  canManage: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const changeRole = (id: string, role: string) => {
    startTransition(async () => {
      const result = await setUserRole(id, role);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  if (profiles.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-14 text-center">
        <p className="font-semibold">No staff profiles yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Profiles are created automatically the first time a staff member signs in.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {profiles.map((profile) => (
        <li key={profile.id} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
            {(profile.full_name || "Staff").slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{profile.full_name || "Unnamed staff"}</p>
            <p className="truncate text-xs text-muted-foreground">{profile.id.slice(0, 8)}</p>
          </div>
          {profile.id === currentUserId ? (
            <span className="shrink-0 rounded-full bg-reda-soft px-2.5 py-1 text-[10px] font-bold uppercase text-reda-primary">
              You · {profile.role}
            </span>
          ) : (
            <select
              value={profile.role}
              disabled={!canManage || pending}
              onChange={(event) => changeRole(profile.id, event.target.value)}
              className="h-10 shrink-0 rounded-lg border border-input bg-background px-2 text-xs disabled:opacity-60"
              aria-label={`Role for ${profile.full_name || "staff"}`}
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          )}
        </li>
      ))}
    </ul>
  );
}

export function RolesNotice() {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-reda-soft p-3 text-xs text-reda-charcoal">
      <Shield className="mt-0.5 h-4 w-4 shrink-0 text-reda-growth" />
      Roles are enforced in Supabase with row level security. Only administrators can
      change roles, and nobody can change their own role.
    </p>
  );
}