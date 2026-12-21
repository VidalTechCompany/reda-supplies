import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const body = await request.json();
    const { roleId, newCode, newName } = body;

    if (!roleId || !newCode || !newName) {
      return NextResponse.json({ error: 'Role ID, new code, and new name are required' }, { status: 400 });
    }

    // Validate code format
    if (!/^[A-Z_][A-Z0-9_]*$/.test(newCode)) {
      return NextResponse.json({ error: 'Code must be uppercase with underscores only' }, { status: 400 });
    }

    // Get source role
    const { data: sourceRole } = await supabase
      .from('system_roles')
      .select('*')
      .eq('id', roleId)
      .single();

    if (!sourceRole) {
      return NextResponse.json({ error: 'Source role not found' }, { status: 404 });
    }

    // Create new role
    const { data: newRole, error: roleError } = await supabase
      .from('system_roles')
      .insert({
        code: newCode,
        name: newName,
        description: sourceRole.description,
        role_type: 'custom',
        sort_order: sourceRole.sort_order + 1,
      })
      .select()
      .single();

    if (roleError) {
      if (roleError.code === '23505') {
        return NextResponse.json({ error: 'Role code already exists' }, { status: 400 });
      }
      return NextResponse.json({ error: roleError.message }, { status: 500 });
    }

    // Copy permissions
    const { data: permissions } = await supabase
      .from('role_permissions')
      .select('permission_id')
      .eq('role_id', roleId);

    if (permissions && permissions.length > 0) {
      const rolePerms = permissions.map(p => ({
        role_id: newRole.id,
        permission_id: p.permission_id,
      }));

      const { error: permError } = await supabase
        .from('role_permissions')
        .insert(rolePerms);

      if (permError) {
        return NextResponse.json({ error: permError.message }, { status: 500 });
      }
    }

    // Log activity
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      actor: user?.email || 'system',
      action: 'role_clone',
      entity: 'role',
      entity_id: newRole.id,
      details: { sourceRoleId: roleId, newCode, newName },
    });

    return NextResponse.json({ success: true, role: newRole });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Clone role API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}