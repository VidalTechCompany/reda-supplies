"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { saveSettings } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/admin/data";

const fieldClass = "h-11 rounded-lg border-input bg-background text-base sm:text-sm";

export function SettingsForm({ settings, canManage }: { settings: SiteSettings; canManage: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(settings);
  const [pending, startTransition] = useTransition();

  const update = (key: keyof SiteSettings, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = () => {
    startTransition(async () => {
      const result = await saveSettings(values);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border/70 bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="company_name">Company name</Label>
          <Input id="company_name" value={values.company_name} onChange={(e) => update("company_name", e.target.value)} className={fieldClass} disabled={!canManage} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} className={fieldClass} disabled={!canManage} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={values.email} onChange={(e) => update("email", e.target.value)} className={fieldClass} disabled={!canManage} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="whatsapp">WhatsApp number</Label>
          <Input id="whatsapp" value={values.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} className={fieldClass} disabled={!canManage} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" value={values.location} onChange={(e) => update("location", e.target.value)} className={fieldClass} disabled={!canManage} />
        </div>
      </div>

      {!canManage && (
        <p className="rounded-lg bg-reda-soft px-3 py-2 text-xs text-reda-charcoal">
          Only administrators can change website settings.
        </p>
      )}

      <Button onClick={submit} disabled={pending || !canManage} className="w-full sm:w-auto">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        Save settings
      </Button>
    </div>
  );
}