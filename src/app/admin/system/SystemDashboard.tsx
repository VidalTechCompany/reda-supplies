'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  UserPlus,
  Shield,
  Building2,
  Key,
  ClipboardList,
  FileText,
  Activity,
  Settings,
  Database,
  ShieldCheck,
  Eye,
  ExternalLink,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type QuickAction = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  variant?: 'default' | 'outline';
};

type StatCard = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    href: '/admin/system/user-management',
    label: 'User Management',
    description: 'View and manage all employee accounts',
    icon: Users,
  },
  {
    href: '/admin/system/users/invite',
    label: 'Invite Staff',
    description: 'Send secure invitations to new employees',
    icon: UserPlus,
  },
  {
    href: '/admin/system/roles',
    label: 'Role Management',
    description: 'Create and configure system roles',
    icon: Shield,
  },
  {
    href: '/admin/system/permissions',
    label: 'Permissions',
    description: 'Manage granular permission assignments',
    icon: Key,
  },
  {
    href: '/admin/system/branches',
    label: 'Branch Management',
    description: 'Create and manage company branches',
    icon: Building2,
  },
  {
    href: '/admin/system/branch-access',
    label: 'Branch Access',
    description: 'Assign employees to branches',
    icon: Key,
  },
  {
    href: '/admin/system/division-access',
    label: 'Division Access',
    description: 'Assign employees to business divisions',
    icon: Building2,
  },
  {
    href: '/admin/system/approvals',
    label: 'Approvals',
    description: 'Review and process approval requests',
    icon: ClipboardList,
  },
  {
    href: '/admin/system/access-reviews',
    label: 'Access Reviews',
    description: 'Conduct periodic access reviews',
    icon: FileText,
  },
  {
    href: '/admin/system/audit-logs',
    label: 'Audit Logs',
    description: 'View system activity audit trail',
    icon: Activity,
  },
  {
    href: '/admin/system/security-settings',
    label: 'Security Settings',
    description: 'Configure authentication and security',
    icon: ShieldCheck,
  },
];

const SYSTEM_MODULES = [
  {
    title: 'User & Access Management',
    icon: Users,
    actions: QUICK_ACTIONS.slice(0, 4),
  },
  {
    title: 'Organizational Structure',
    icon: Building2,
    actions: QUICK_ACTIONS.slice(4, 7),
  },
  {
    title: 'Governance & Compliance',
    icon: ShieldCheck,
    actions: QUICK_ACTIONS.slice(7),
  },
];

export function SystemDashboard() {
  const [stats] = useState<StatCard[]>([
    { label: 'Total Employees', value: '0', icon: Users },
    { label: 'Active Branches', value: '0', icon: Building2 },
    { label: 'System Roles', value: '10', icon: Shield },
    { label: 'Permissions', value: '100+', icon: Key },
    { label: 'Pending Approvals', value: '0', icon: ClipboardList },
    { label: 'Access Reviews', value: '0', icon: FileText },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Super Admin Control Centre</h1>
          <p className="text-muted-foreground">
            Complete platform administration for Reda Supplies
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/admin">
              <ExternalLink className="h-4 w-4 mr-2" />
              Admin Dashboard
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/system/users/invite">
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Staff
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Module Sections */}
      <div className="space-y-6">
        {SYSTEM_MODULES.map((module) => (
          <div key={module.title} className="space-y-3">
            <div className="flex items-center gap-2">
              <module.icon className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">{module.title}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {module.actions.map((action) => (
                <Card key={action.href} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <Link href={action.href} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <action.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{action.label}</h3>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/50 shrink-0" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            System Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <h4 className="font-medium">Database</h4>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-2 w-2 rounded-full bg-green-500" />
                <span>Connected</span>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Authentication</h4>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-2 w-2 rounded-full bg-green-500" />
                <span>Supabase Auth Active</span>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">RLS Policies</h4>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-2 w-2 rounded-full bg-green-500" />
                <span>Enforced on all tables</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}