import { getSettings } from "@/lib/admin/data";
import { requireAdminUser } from "@/lib/admin/auth";
import { SettingsForm } from "@/components/admin/settings-form";
import { PushSettings } from "@/components/admin/push-settings";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const [user, settings] = await Promise.all([requireAdminUser(), getSettings()]);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Website settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Contact details used across the website and installed app.
        </p>
      </div>
      <SettingsForm settings={settings} canManage={user.role === "admin"} />
      <PushSettings canSend={user.role === "admin"} />
    </div>
  );
}