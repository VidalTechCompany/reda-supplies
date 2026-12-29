import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    // Get all roles with their permissions
    const { data: roles } = await supabase
      .from('system_roles')
      .select(`
        id,
        code,
        name,
        role_permissions (
          permission_id,
          permissions!inner (code)
        )
      `)
      .order('sort_order')
      .order('code');

    const rolesWithPerms = (roles || []).map(role => ({
      role_id: role.id,
      role_code: role.code,
      role_name: role.name,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      permissions: (role.role_permissions || []).map((rp: any) => rp.permissions.code),
    }));

    return NextResponse.json({ roles: rolesWithPerms });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Roles with permissions API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}