'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Shield,
  Key,
  Users,
  Bell,
  Loader2,
  AlertCircle,
  CheckCircle,
  X,
  Save,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SecuritySettings {
  mfa_required_roles: string[];
  session_timeout_minutes: number;
  max_failed_login_attempts: number;
  lockout_duration_minutes: number;
  password_min_length: number;
  password_require_uppercase: boolean;
  password_require_lowercase: boolean;
  password_require_numbers: boolean;
  password_require_symbols: boolean;
  password_expiry_days: number;
  audit_log_retention_days: number;
  ip_whitelist_enabled: boolean;
  ip_whitelist: string[];
}

const DEFAULT_SETTINGS: SecuritySettings = {
  mfa_required_roles: ['SUPER_ADMIN', 'DIRECTOR'],
  session_timeout_minutes: 480,
  max_failed_login_attempts: 5,
  lockout_duration_minutes: 30,
  password_min_length: 12,
  password_require_uppercase: true,
  password_require_lowercase: true,
  password_require_numbers: true,
  password_require_symbols: true,
  password_expiry_days: 90,
  audit_log_retention_days: 2555,
  ip_whitelist_enabled: false,
  ip_whitelist: [],
};

const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'DIRECTOR', label: 'Director' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'DIGITAL_MARKETER', label: 'Digital Marketer' },
  { value: 'CAMERAMAN', label: 'Cameraman' },
  { value: 'SALES_REP', label: 'Sales Rep' },
  { value: 'CUSTOMER_CARE', label: 'Customer Care' },
  { value: 'FINANCE_OFFICER', label: 'Finance Officer' },
];

interface SectionProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

const Section = ({ title, icon: Icon, children }: SectionProps) => (
  <Card className="mb-6">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export function SecuritySettingsPage() {
  const [settings, setSettings] = useState<SecuritySettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/system/security-settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings || DEFAULT_SETTINGS);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch security settings:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/system/security-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Security settings saved successfully!');
      } else {
        toast.error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleMfaRoleChange = (role: string, checked: boolean) => {
    setSettings(prev => ({
      ...prev,
      mfa_required_roles: checked
        ? [...prev.mfa_required_roles, role]
        : prev.mfa_required_roles.filter(r => r !== role),
    }));
  };

  const handleIpChange = (ip: string, checked: boolean) => {
    setSettings(prev => ({
      ...prev,
      ip_whitelist: checked
        ? [...prev.ip_whitelist, ip]
        : prev.ip_whitelist.filter(i => i !== ip),
    }));
  };

  const addIp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('ip') as HTMLInputElement;
    const ip = input?.value.trim();
    if (ip && !settings.ip_whitelist.includes(ip)) {
      setSettings(prev => ({ ...prev, ip_whitelist: [...prev.ip_whitelist, ip] }));
      if (input) input.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Settings</h1>
          <p className="text-muted-foreground">
            Configure authentication, authorization, and security policies
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Section title="Multi-Factor Authentication" icon={Shield}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Require MFA for Roles</Label>
              <p className="text-sm text-muted-foreground">
                Users with these roles must have MFA enabled
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ROLE_OPTIONS.map(role => (
              <label
                key={role.value}
                className="flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer"
              >
                <Switch
                  checked={settings.mfa_required_roles.includes(role.value)}
                  onCheckedChange={(checked) => handleMfaRoleChange(role.value, checked)}
                />
                <span className="text-sm">{role.label}</span>
              </label>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Session Management" icon={Key}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="session_timeout">Session Timeout (minutes)</Label>
            <Input
              id="session_timeout"
              type="number"
              value={settings.session_timeout_minutes}
              onChange={(e) => setSettings({ ...settings, session_timeout_minutes: parseInt(e.target.value) })}
              min="15"
              max="1440"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max_failed_attempts">Max Failed Login Attempts</Label>
            <Input
              id="max_failed_attempts"
              type="number"
              value={settings.max_failed_login_attempts}
              onChange={(e) => setSettings({ ...settings, max_failed_login_attempts: parseInt(e.target.value) })}
              min="1"
              max="20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lockout_duration">Lockout Duration (minutes)</Label>
            <Input
              id="lockout_duration"
              type="number"
              value={settings.lockout_duration_minutes}
              onChange={(e) => setSettings({ ...settings, lockout_duration_minutes: parseInt(e.target.value) })}
              min="1"
              max="1440"
            />
          </div>
        </div>
      </Section>

      <Section title="Password Policy" icon={Key}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="password_min_length">Minimum Length</Label>
            <Input
              id="password_min_length"
              type="number"
              value={settings.password_min_length}
              onChange={(e) => setSettings({ ...settings, password_min_length: parseInt(e.target.value) })}
              min="8"
              max="64"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password_expiry_days">Expiry (days)</Label>
            <Input
              id="password_expiry_days"
              type="number"
              value={settings.password_expiry_days}
              onChange={(e) => setSettings({ ...settings, password_expiry_days: parseInt(e.target.value) })}
              min="0"
              max="365"
            />
            <p className="text-xs text-muted-foreground">0 = never expires</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <Switch
              checked={settings.password_require_uppercase}
              onCheckedChange={(checked) => setSettings({ ...settings, password_require_uppercase: checked })}
            />
            <span className="text-sm">Require Uppercase</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <Switch
              checked={settings.password_require_lowercase}
              onCheckedChange={(checked) => setSettings({ ...settings, password_require_lowercase: checked })}
            />
            <span className="text-sm">Require Lowercase</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <Switch
              checked={settings.password_require_numbers}
              onCheckedChange={(checked) => setSettings({ ...settings, password_require_numbers: checked })}
            />
            <span className="text-sm">Require Numbers</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <Switch
              checked={settings.password_require_symbols}
              onCheckedChange={(checked) => setSettings({ ...settings, password_require_symbols: checked })}
            />
            <span className="text-sm">Require Symbols</span>
          </label>
        </div>
      </Section>

      <Section title="Audit & Compliance" icon={Shield}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="audit_log_retention">Audit Log Retention (days)</Label>
            <Input
              id="audit_log_retention"
              type="number"
              value={settings.audit_log_retention_days}
              onChange={(e) => setSettings({ ...settings, audit_log_retention_days: parseInt(e.target.value) })}
              min="30"
              max="3650"
            />
          </div>
        </div>
      </Section>

      <Section title="IP Access Control" icon={Users}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable IP Whitelist</Label>
              <p className="text-sm text-muted-foreground">
                Restrict admin access to specific IP addresses
              </p>
            </div>
            <Switch
              checked={settings.ip_whitelist_enabled}
              onCheckedChange={(checked) => setSettings({ ...settings, ip_whitelist_enabled: checked })}
            />
          </div>
          <div className="space-y-2">
            <Label>Whitelisted IPs</Label>
            <form onSubmit={addIp} className="flex gap-2">
              <Input
                name="ip"
                type="text"
                placeholder="192.168.1.1 or 192.168.1.0/24"
                className="flex-1 max-w-md"
              />
              <Button type="submit">Add</Button>
            </form>
            <div className="flex flex-wrap gap-2">
              {settings.ip_whitelist.map(ip => (
                <Badge key={ip} variant="secondary" className="gap-1">
                  {ip}
                  <button
                    type="button"
                    onClick={() => setSettings(prev => ({ ...prev, ip_whitelist: prev.ip_whitelist.filter(i => i !== ip) }))}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Toaster />
    </div>
  );
}

export default SecuritySettingsPage;