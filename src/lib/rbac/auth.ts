import { createServerSupabaseClient } from '@/lib/supabase/server';
import type {
  SystemRoleCode,
  PermissionModule,
  PermissionAction,
  Permission,
  SystemRole,
  ExtendedProfile,
  UserBranchAccess,
  UserDivisionAccess,
  UserPermissionOverride,
  EffectivePermission,
  AccountStatus,
} from './types';

export type { SystemRole, Permission };

export interface AuthUser {
  id: string;
  email: string | undefined;
  profile: ExtendedProfile | null;
  roles: SystemRole[];
  permissions: Permission[];
  branchAccess: UserBranchAccess[];
  divisionAccess: UserDivisionAccess[];
  permissionOverrides: UserPermissionOverride[];
}

/**
 * Get the current authenticated user with full RBAC context
 */
export async function getCurrentUserWithRBAC(): Promise<AuthUser | null> {
  const supabase = await createServerSupabaseClient();
  
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;

  // Get extended profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Get user's active role assignments with role details
  const { data: roleAssignments } = await supabase
    .from('user_role_assignments')
    .select(`
      role_id,
      system_roles!inner (
        id,
        code,
        name,
        description,
        role_type,
        is_active,
        sort_order
      )
    `)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .or('expires_at.is.null,expires_at.gt.now()')
    .lte('starts_at', new Date().toISOString());

  const roles = ((roleAssignments || [])
    .map(ra => ra.system_roles)
    .filter(Boolean)) as unknown as SystemRole[];

  // Get user's branch access
  const { data: branchAccess } = await supabase
    .from('user_branch_access')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .or('expires_at.is.null,expires_at.gt.now()')
    .lte('starts_at', new Date().toISOString());

  // Get user's division access
  const { data: divisionAccess } = await supabase
    .from('user_division_access')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .or('expires_at.is.null,expires_at.gt.now()')
    .lte('starts_at', new Date().toISOString());

  // Get user's permission overrides
  const { data: permissionOverrides } = await supabase
    .from('user_permission_overrides')
    .select(`
      *,
      permissions!inner (
        id,
        code,
        name,
        module,
        action
      )
    `)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .or('expires_at.is.null,expires_at.gt.now()')
    .lte('starts_at', new Date().toISOString());

  // Get all permissions from roles
  const roleIds = roles.map(r => r.id);
  let permissions: Permission[] = [];
  
  if (roleIds.length > 0) {
    const { data: rolePerms } = await supabase
      .from('role_permissions')
      .select(`
        permission_id,
        permissions!inner (
          id,
          code,
          name,
          description,
          module,
          action,
          is_system
        )
      `)
      .in('role_id', roleIds);

    permissions = ((rolePerms || [])
      .map(rp => rp.permissions)
      .filter(Boolean)) as unknown as Permission[];
  }

  return {
    id: user.id,
    email: user.email,
    profile: profile as ExtendedProfile | null,
    roles,
    permissions,
    branchAccess: (branchAccess || []) as UserBranchAccess[],
    divisionAccess: (divisionAccess || []) as UserDivisionAccess[],
    permissionOverrides: (permissionOverrides || []) as UserPermissionOverride[],
  };
}

/**
 * Check if user has a specific role
 */
export function hasRole(user: AuthUser | null, roleCode: SystemRoleCode): boolean {
  if (!user) return false;
  return user.roles.some(r => r.code === roleCode);
}

/**
 * Check if user is SUPER_ADMIN
 */
export function isSuperAdmin(user: AuthUser | null): boolean {
  return hasRole(user, 'SUPER_ADMIN');
}

/**
 * Check if user is DIRECTOR
 */
export function isDirector(user: AuthUser | null): boolean {
  return hasRole(user, 'DIRECTOR');
}

/**
 * Check if user is DELEGATED ADMIN
 */
export function isDelegatedAdmin(user: AuthUser | null): boolean {
  return hasRole(user, 'ADMIN');
}

/**
 * Check if user has a specific permission
 * Considers role permissions and user-specific overrides
 */
export function hasPermission(
  user: AuthUser | null,
  permissionCode: string,
  options?: {
    branchId?: string;
    divisionId?: string;
  }
): boolean {
  if (!user) return false;

  // SUPER_ADMIN bypasses all checks
  if (isSuperAdmin(user)) return true;

  // Check for explicit DENY override first
  const denyOverride = user.permissionOverrides.find(po => 
    po.permissions?.code === permissionCode &&
    po.effect === 'DENY' &&
    (po.branch_id === null || po.branch_id === options?.branchId) &&
    (po.division_id === null || po.division_id === options?.divisionId)
  );

  if (denyOverride) return false;

  // Check for explicit ALLOW override
  const allowOverride = user.permissionOverrides.find(po => 
    po.permissions?.code === permissionCode &&
    po.effect === 'ALLOW' &&
    (po.branch_id === null || po.branch_id === options?.branchId) &&
    (po.division_id === null || po.division_id === options?.divisionId)
  );

  if (allowOverride) return true;

  // Check role-based permissions
  return user.permissions.some(p => p.code === permissionCode);
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(
  user: AuthUser | null,
  permissionCodes: string[],
  options?: {
    branchId?: string;
    divisionId?: string;
  }
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return permissionCodes.some(code => hasPermission(user, code, options));
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(
  user: AuthUser | null,
  permissionCodes: string[],
  options?: {
    branchId?: string;
    divisionId?: string;
  }
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return permissionCodes.every(code => hasPermission(user, code, options));
}

/**
 * Check if user has access to a specific branch
 */
export function hasBranchAccess(user: AuthUser | null, branchId: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return user.branchAccess.some(ba => ba.branch_id === branchId);
}

/**
 * Check if user has access to a specific division
 */
export function hasDivisionAccess(user: AuthUser | null, divisionId: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return user.divisionAccess.some(da => da.division_id === divisionId);
}

/**
 * Check if user can access a resource with permission + branch + division
 */
export function canAccess(
  user: AuthUser | null,
  permissionCode: string,
  options?: {
    branchId?: string;
    divisionId?: string;
  }
): boolean {
  if (!user) return false;
  
  // Check permission
  if (!hasPermission(user, permissionCode, options)) return false;

  // Check branch access if specified
  if (options?.branchId && !hasBranchAccess(user, options.branchId)) return false;

  // Check division access if specified
  if (options?.divisionId && !hasDivisionAccess(user, options.divisionId)) return false;

  return true;
}

/**
 * Get user's primary branch
 */
export function getPrimaryBranch(user: AuthUser | null): UserBranchAccess | null {
  if (!user) return null;
  return user.branchAccess.find(ba => ba.is_primary) || null;
}

/**
 * Get user's active branches
 */
export function getActiveBranches(user: AuthUser | null): UserBranchAccess[] {
  if (!user) return [];
  return user.branchAccess.filter(ba => ba.is_active);
}

/**
 * Get user's active divisions
 */
export function getActiveDivisions(user: AuthUser | null): UserDivisionAccess[] {
  if (!user) return [];
  return user.divisionAccess.filter(da => da.is_active);
}

/**
 * Get user's effective permissions (combining roles and overrides)
 */
export function getEffectivePermissions(user: AuthUser | null): EffectivePermission[] {
  if (!user) return [];

  const effective = new Map<string, EffectivePermission>();

  // Add role-based permissions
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

  // Apply overrides (DENY takes precedence)
  for (const override of user.permissionOverrides) {
    const perm = override.permissions;
    if (!perm) continue;
    const existing = effective.get(perm.code);
    
    if (override.effect === 'DENY') {
      effective.set(perm.code, {
        permission_code: perm.code,
        permission_name: perm.name,
        module: perm.module,
        action: perm.action,
        source: 'override_deny',
        granted: false,
      });
    } else if (override.effect === 'ALLOW' && !existing) {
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
}

/**
 * Check if user account is active
 */
export function isAccountActive(user: AuthUser | null): boolean {
  if (!user || !user.profile) return false;
  return user.profile.account_status === 'active';
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(user: AuthUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return hasPermission(user, 'users.manage') || hasPermission(user, 'users.assign_role');
}

/**
 * Check if user can manage roles
 */
export function canManageRoles(user: AuthUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return hasPermission(user, 'roles.manage') || hasPermission(user, 'roles.assign_permissions');
}

/**
 * Check if user can manage branches
 */
export function canManageBranches(user: AuthUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return hasPermission(user, 'branches.manage');
}

/**
 * Check if user can view audit logs
 */
export function canViewAuditLogs(user: AuthUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return hasPermission(user, 'audit_logs.view');
}

/**
 * Require authentication and return user with RBAC context
 */
export async function requireAuthWithRBAC(): Promise<AuthUser> {
  const user = await getCurrentUserWithRBAC();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

/**
 * Require specific role
 */
export async function requireRole(roleCode: SystemRoleCode): Promise<AuthUser> {
  const user = await requireAuthWithRBAC();
  if (!hasRole(user, roleCode)) {
    throw new Error('Forbidden: Insufficient role');
  }
  return user;
}

/**
 * Require specific permission
 */
export async function requirePermission(
  permissionCode: string,
  options?: { branchId?: string; divisionId?: string }
): Promise<AuthUser> {
  const user = await requireAuthWithRBAC();
  if (!hasPermission(user, permissionCode, options)) {
    throw new Error('Forbidden: Insufficient permission');
  }
  return user;
}

/**
 * Require SUPER_ADMIN
 */
export async function requireSuperAdmin(): Promise<AuthUser> {
  return requireRole('SUPER_ADMIN');
}

/**
 * Require DIRECTOR or SUPER_ADMIN
 */
export async function requireDirectorOrAbove(): Promise<AuthUser> {
  const user = await requireAuthWithRBAC();
  if (!isSuperAdmin(user) && !isDirector(user)) {
    throw new Error('Forbidden: Director or Super Admin required');
  }
  return user;
}

/**
 * Require ADMIN or above
 */
export async function requireAdminOrAbove(): Promise<AuthUser> {
  const user = await requireAuthWithRBAC();
  if (!isSuperAdmin(user) && !isDirector(user) && !isDelegatedAdmin(user)) {
    throw new Error('Forbidden: Admin or above required');
  }
  return user;
}