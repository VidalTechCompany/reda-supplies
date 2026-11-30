import { getAdminProfiles } from "@/lib/admin/data";
import { requireAdminUser } from "@/lib/admin/auth";
import { RolesNotice, UsersManager } from "@/components/admin/users-manager";

export const metadata = { title: "Users & roles" };

export default async function AdminUsersPage() {
  const [user, profiles] = await Promise.all([requireAdminUser(), getAdminProfiles()]);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Users &amp; roles</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage who can access the dashboard.</p>
      </div>
      <RolesNotice />
      <UsersManager profiles={profiles} currentUserId={user.id} canManage={user.role === "admin"} />
    </div>
  );
}