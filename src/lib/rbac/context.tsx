'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { AuthUser, SystemRoleCode, EffectivePermission, SystemRole, UserPermissionOverride, Permission, UserBranchAccess, UserDivisionAccess } from './types';

interface RBACContextValue {
  user: AuthUser | null;
  loading: boolean;
  hasRole: (roleCode: SystemRoleCode) => boolean;
  hasPermission: (permissionCode: string, options?: { branchId?: string; divisionId?: string }) => boolean;
  hasAnyPermission: (permissionCodes: string[], options?: { branchId?: string; divisionId?: string }) => boolean;
  hasAllPermissions: (permissionCodes: string[], options?: { branchId?: string; divisionId?: string }) => boolean;
  hasBranchAccess: (branchId: string) => boolean;
  hasDivisionAccess: (divisionId: string) => boolean;
  canAccess: (permissionCode: string, options?: { branchId?: string; divisionId?: string }) => boolean;
  getEffectivePermissions: () => EffectivePermission[];
  isSuperAdmin: () => boolean;
  isDirector: () => boolean;
  isDelegatedAdmin: () => boolean;
  canManageUsers: () => boolean;
  canManageRoles: () => boolean;
  canManageBranches: () => boolean;
  canViewAuditLogs: () => boolean;
  isAccountActive: () => boolean;
  primaryBranch: { id: string; name: string } | null;
  activeBranches: { id: string; name: string }[];
  activeDivisions: { id: string; name: string }[];
  refetch: () => Promise<void>;
}

const RBACContext = createContext<RBACContextValue | null>(null);

export function RBACProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/rbac-user');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUser();
  }, []);

  const hasRole = (roleCode: SystemRoleCode): boolean => {
    if (!user) return false;
    return user.roles.some((r: SystemRole) => r.code === roleCode);
  };

  const hasPermission = (
    permissionCode: string,
    options?: { branchId?: string; divisionId?: string }
  ): boolean => {
    if (!user) return false;
    if (hasRole('SUPER_ADMIN')) return true;

    // Check DENY override first
    const denyOverride = user.permissionOverrides.find((po: UserPermissionOverride) =>
      po.permissions?.code === permissionCode &&
      po.effect === 'DENY' &&
      (po.branch_id === null || po.branch_id === options?.branchId) &&
      (po.division_id === null || po.division_id === options?.divisionId)
    );
    if (denyOverride) return false;

    // Check ALLOW override
    const allowOverride = user.permissionOverrides.find((po: UserPermissionOverride) =>
      po.permissions?.code === permissionCode &&
      po.effect === 'ALLOW' &&
      (po.branch_id === null || po.branch_id === options?.branchId) &&
      (po.division_id === null || po.division_id === options?.divisionId)
    );
    if (allowOverride) return true;

    // Check role permissions
    return user.permissions.some((p: Permission) => p.code === permissionCode);
  };

  const hasAnyPermission = (
    permissionCodes: string[],
    options?: { branchId?: string; divisionId?: string }
  ): boolean => {
    if (!user) return false;
    if (hasRole('SUPER_ADMIN')) return true;
    return permissionCodes.some(code => hasPermission(code, options));
  };

  const hasAllPermissions = (
    permissionCodes: string[],
    options?: { branchId?: string; divisionId?: string }
  ): boolean => {
    if (!user) return false;
    if (hasRole('SUPER_ADMIN')) return true;
    return permissionCodes.every(code => hasPermission(code, options));
  };

  const hasBranchAccess = (branchId: string): boolean => {
    if (!user) return false;
    if (hasRole('SUPER_ADMIN')) return true;
    return user.branchAccess.some((ba: UserBranchAccess) => ba.branch_id === branchId);
  };

  const hasDivisionAccess = (divisionId: string): boolean => {
    if (!user) return false;
    if (hasRole('SUPER_ADMIN')) return true;
    return user.divisionAccess.some((da: UserDivisionAccess) => da.division_id === divisionId);
  };

  const canAccess = (
    permissionCode: string,
    options?: { branchId?: string; divisionId?: string }
  ): boolean => {
    if (!user) return false;
    if (!hasPermission(permissionCode, options)) return false;
    if (options?.branchId && !hasBranchAccess(options.branchId)) return false;
    if (options?.divisionId && !hasDivisionAccess(options.divisionId)) return false;
    return true;
  };

  const getEffectivePermissions = (): EffectivePermission[] => {
    if (!user) return [];

    const effective = new Map<string, EffectivePermission>();

    // Role permissions
    for (const perm of user.permissions) {
      effective.set(perm.code, {
        permission_code: perm.code,
        permission_name: perm.name,
        module: perm.module,
        action: perm.action,
        source: 'role',
        granted: true,
      });
    }

    // Overrides
    for (const override of user.permissionOverrides) {
      const perm = override.permissions;
      if (!perm) continue;
      if (override.effect === 'DENY') {
        effective.set(perm.code, {
          permission_code: perm.code,
          permission_name: perm.name,
          module: perm.module,
          action: perm.action,
          source: 'override_deny',
          granted: false,
        });
      } else if (override.effect === 'ALLOW' && !effective.has(perm.code)) {
        effective.set(perm.code, {
          permission_code: perm.code,
          permission_name: perm.name,
          module: perm.module,
          action: perm.action,
          source: 'override_allow',
          granted: true,
        });
      }
    }

    return Array.from(effective.values());
  };

  const isSuperAdmin = (): boolean => hasRole('SUPER_ADMIN');
  const isDirector = (): boolean => hasRole('DIRECTOR');
  const isDelegatedAdmin = (): boolean => hasRole('ADMIN');

  const canManageUsers = (): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return hasPermission('users.manage') || hasPermission('users.assign_role');
  };

  const canManageRoles = (): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return hasPermission('roles.manage') || hasPermission('roles.assign_permissions');
  };

  const canManageBranches = (): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return hasPermission('branches.manage');
  };

  const canViewAuditLogs = (): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return hasPermission('audit_logs.view');
  };

  const isAccountActive = (): boolean => {
    if (!user || !user.profile) return false;
    return user.profile.account_status === 'active';
  };

  const primaryBranch = user?.branchAccess.find((ba) => ba.is_primary) || null;
  const activeBranches = user?.branchAccess.filter((ba) => ba.is_active) || [];
  const activeDivisions = user?.divisionAccess.filter((da) => da.is_active) || [];

  return (
    <RBACContext.Provider value={{
      user,
      loading,
      hasRole,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      hasBranchAccess,
      hasDivisionAccess,
      canAccess,
      getEffectivePermissions,
      isSuperAdmin,
      isDirector,
      isDelegatedAdmin,
      canManageUsers,
      canManageRoles,
      canManageBranches,
      canViewAuditLogs,
      isAccountActive,
      primaryBranch: primaryBranch ? { id: primaryBranch.branch_id, name: '' } : null,
      activeBranches: activeBranches.map(ba => ({ id: ba.branch_id, name: '' })),
      activeDivisions: activeDivisions.map(da => ({ id: da.division_id, name: '' })),
      refetch: fetchUser,
    }}>
      {children}
    </RBACContext.Provider>
  );
}

export function useRBAC() {
  const context = useContext(RBACContext);
  if (!context) {
    throw new Error('useRBAC must be used within an RBACProvider');
  }
  return context;
}

// Permission guard component
interface PermissionGuardProps {
  permission: string;
  branchId?: string;
  divisionId?: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({ 
  permission, 
  branchId, 
  divisionId, 
  children, 
  fallback = null 
}: PermissionGuardProps) {
  const { hasPermission, loading } = useRBAC();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (hasPermission(permission, { branchId, divisionId })) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

// Role guard component
interface RoleGuardProps {
  role: SystemRoleCode;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ role, children, fallback = null }: RoleGuardProps) {
  const { hasRole, loading } = useRBAC();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (hasRole(role)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

// Super Admin only component
export function SuperAdminOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { isSuperAdmin, loading } = useRBAC();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (isSuperAdmin()) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

// Director or above component
export function DirectorOrAbove({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { isSuperAdmin, isDirector, loading } = useRBAC();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (isSuperAdmin() || isDirector()) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

// Admin or above component
export function AdminOrAbove({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { isSuperAdmin, isDirector, isDelegatedAdmin, loading } = useRBAC();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (isSuperAdmin() || isDirector() || isDelegatedAdmin()) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}