import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const { id } = await params;

    const body = await request.json();
    const { permissionCodes } = body;

    // Check if role is a system role
    const { data: role } = await supabase
      .from('system_roles')
      .select('code, role_type')
      .eq('id', id)
      .single();

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    if (role.code === 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Cannot modify SUPER_ADMIN permissions' }, { status: 400 });
    }

    // Get permission IDs
    const { data: permissions } = await supabase
      .from('permissions')
      .select('id, code')
      .in('code', permissionCodes);

    if (!permissions || permissions.length !== permissionCodes.length) {
      return NextResponse.json({ error: 'Some permissions not found' }, { status: 400 });
    }

    // Remove existing permissions
    await supabase
      .from('role_permissions')
      .delete()
      .eq('role_id', id);

    // Insert new permissions
    const rolePerms = permissions.map(p => ({
      role_id: id,
      permission_id: p.id,
    }));

    const { error } = await supabase
      .from('role_permissions')
      .insert(rolePerms);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system',
      action: 'role_permissions_update',
      entity: 'role_permissions',
      entity_id: id,
      details: { permissionCodes },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Assign permissions API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}