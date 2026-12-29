'use client';

import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import {
  Users,
  Building2,
  ShieldCheck,
  KeyRound,
  ClipboardList,
  FileCheck,
  ArrowRight,
  Activity,
  Search,
  Plus,
  ExternalLink,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MetricItem {
  id: string;
  label: string;
  value: string;
  description: string;
  status?: 'active' | 'inactive';
}

interface CardItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  meta?: string;
}

interface ActivityItem {
  id: string;
  text: string;
}

const METRICS: MetricItem[] = [
  {
    id: 'total-employees',
    label: 'Total Employees',
    value: '0',
    description: 'Across 12 departments',
    status: 'active',
  },
  {
    id: 'active-branches',
    label: 'Active Branches',
    value: '0',
    description: '47 counties covered',
    status: 'active',
  },
  {
    id: 'system-roles',
    label: 'System Roles',
    value: '10',
    description: '10 customized tiers',
    status: 'active',
  },
  {
    id: 'permissions',
    label: 'Permissions',
    value: '100+',
    description: 'All items reviewed',
    status: 'active',
  },
  {
    id: 'pending-approvals',
    label: 'Pending Approvals',
    value: '0',
    description: 'No items pending',
    status: 'inactive',
  },
  {
    id: 'access-reviews',
    label: 'Access Reviews',
    value: '0',
    description: 'Last review completed',
    status: 'active',
  },
];

const USER_ACCESS_ACTIONS: CardItem[] = [
  {
    id: 'user-management',
    title: 'User Management',
    description: 'View, filter, and manage all employee accounts',
    href: '/admin/system/user-management',
    icon: Users,
    meta: '12 members',
  },
  {
    id: 'invite-staff',
    title: 'Invite Staff',
    description:
      'Send secure onboarding invitations to new employees with role pre-selection',
    href: '/admin/system/users/invite',
    icon: Plus,
    meta: '3 pending',
  },
  {
    id: 'role-management',
    title: 'Role Management',
    description:
      'Create, configure, and assign system roles and permission matrices',
    href: '/admin/system/roles',
    icon: ShieldCheck,
    meta: '5 roles',
  },
  {
    id: 'permissions',
    title: 'Permissions',
    description: 'Manage granular permission assignments and access levels',
    href: '/admin/system/permissions',
    icon: KeyRound,
    meta: '100+ grants',
  },
];

const ORGANIZATIONAL_ACTIONS: CardItem[] = [
  {
    id: 'branch-management',
    title: 'Branch Management',
    description: 'Create, configure, and manage regional company branches',
    href: '/admin/system/branches',
    icon: Building2,
    meta: '4 branches',
  },
  {
    id: 'branch-access',
    title: 'Branch Access',
    description: 'Assign, transfer, and audit employee branch access rules',
    href: '/admin/system/branch-access',
    icon: KeyRound,
    meta: '8 rules',
  },
  {
    id: 'division-access',
    title: 'Division Access',
    description:
      'Assign employees to business divisions, teams, and departments',
    href: '/admin/system/division-access',
    icon: Building2,
    meta: '6 divisions',
  },
];

const GOVERNANCE_ACTIONS: CardItem[] = [
  {
    id: 'approvals',
    title: 'Approvals',
    description: 'Review, process, and track pending administrative requests',
    href: '/admin/system/approvals',
    icon: ClipboardList,
    meta: '2 pending',
  },
  {
    id: 'access-reviews',
    title: 'Access Reviews',
    description: 'Conduct periodic access reviews and compliance audits',
    href: '/admin/system/access-reviews',
    icon: FileCheck,
    meta: 'Last: Dec 2026',
  },
  {
    id: 'audit-logs',
    title: 'Audit Logs',
    description:
      'Full system activity audit trail, timestamps, and security logs',
    href: '/admin/system/audit-logs',
    icon: Activity,
    meta: '142 entries',
  },
];

const COLUMNS: { title: string; actions: CardItem[] }[] = [
  { title: 'User & Access Management', actions: USER_ACCESS_ACTIONS },
  { title: 'Organizational Structure', actions: ORGANIZATIONAL_ACTIONS },
  { title: 'Governance & Compliance', actions: GOVERNANCE_ACTIONS },
];

const ACTIVITIES: ActivityItem[] = [
  { id: '1', text: 'Last login: 4 mins ago by Administrator' },
  { id: '2', text: 'Role updated: Branch Access rules' },
  { id: '3', text: 'No pending security alerts' },
];

const staggerContainer: Variants = {
  show: { transition: { staggerChildren: 0.05 } },
};

const fadeItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

function MetricCard({ metric }: { metric: MetricItem }) {
  const isInactive = metric.status === 'inactive';
  return (
    <div
      className={cn(
        'rounded-md p-3',
        isInactive ? 'bg-muted/50 text-muted-foreground' : 'bg-muted/40',
      )}
    >
      <p
        className={cn(
          'text-2xl font-bold tracking-tight',
          isInactive ? 'text-muted-foreground' : 'text-foreground',
        )}
      >
        {metric.value}
      </p>
      <p className="mt-0.5 text-xs font-medium text-foreground">{metric.label}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{metric.description}</p>
    </div>
  );
}

function ActionCard({ item }: { item: CardItem }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className="group block rounded-md border border-border bg-card p-3 transition-all duration-200 hover:-translate-y-2 hover:border-reda-growth/40"
    >
      <div className="flex items-start gap-2">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-reda-accent/10 text-reda-growth">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold tracking-tight">{item.title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
          {item.meta && (
            <p className="mt-0.5 text-xs text-muted-foreground/80">{item.meta}</p>
          )}
        </div>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

function RecentActivity() {
  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-reda-growth" aria-hidden="true" />
        <h3 className="text-sm font-semibold tracking-tight">Recent Activity</h3>
      </div>
      <ul className="mt-2 space-y-1">
        {ACTIVITIES.map((activity) => (
          <li key={activity.id} className="text-xs text-muted-foreground">
            {activity.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SystemDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Settings &amp; Administration
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            User &amp; Access Management
          </h1>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search tools, roles, or users..."
              className="pl-9"
              aria-label="Search tools, roles, or users"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button asChild variant="outline">
              <Link href="/admin">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Admin Dashboard
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/system/users/invite">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Invite Staff
              </Link>
            </Button>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium">
          <span className="h-2 w-2 rounded-full bg-reda-accent" aria-hidden="true" />
          System Active &middot; All 47 Counties
        </div>
      </div>

      {/* KPI bar */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
      >
        {METRICS.map((metric) => (
          <motion.div key={metric.id} variants={fadeItem}>
            <MetricCard metric={metric} />
          </motion.div>
        ))}
      </motion.div>

      {/* Three-column hub */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {COLUMNS.map((column) => (
          <motion.div
            key={column.title}
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="space-y-2"
          >
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {column.title}
            </h2>
            {column.actions.map((action) => (
              <motion.div key={action.id} variants={fadeItem}>
                <ActionCard item={action} />
              </motion.div>
            ))}
          </motion.div>
        ))}
      </div>

      {/* Recent activity shelf */}
      <motion.div variants={fadeItem} initial="hidden" animate="show">
        <RecentActivity />
      </motion.div>
    </div>
  );
}
