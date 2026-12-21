import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type { AuthUser, SystemRole, Permission } from '@/lib/rbac/auth';

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    // Get user's permission overrides with permission details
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
            is_system,
            created_at,
            updated_at
          )
        `)
        .in('role_id', roleIds);

      permissions = ((rolePerms || [])
        .map(rp => rp.permissions)
        .filter(Boolean)) as unknown as Permission[];
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      profile: profile || null,
      roles,
      permissions,
      branchAccess: branchAccess || [],
      divisionAccess: divisionAccess || [],
      permissionOverrides: permissionOverrides || [],
    };

    return NextResponse.json(authUser);
  } catch (error) {
    console.error('RBAC user fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}