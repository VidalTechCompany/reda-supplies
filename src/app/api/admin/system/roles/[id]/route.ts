import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const { id } = await params;

    // Check if role is a system role
    const { data: existingRole } = await supabase
      .from('system_roles')
      .select('role_type, code')
      .eq('id', id)
      .single();

    if (!existingRole) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    if (existingRole.role_type === 'system') {
      return NextResponse.json({ error: 'Cannot delete system roles' }, { status: 400 });
    }

    // Check if role is assigned to any users
    const { data: assignments } = await supabase
      .from('user_role_assignments')
      .select('id')
      .eq('role_id', id)
      .eq('is_active', true)
      .limit(1);

    if (assignments && assignments.length > 0) {
      return NextResponse.json({ error: 'Cannot delete role with active assignments. Deactivate first.' }, { status: 400 });
    }

    // Soft delete - deactivate
    const { error } = await supabase
      .from('system_roles')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      actor: user?.email || 'system',
      action: 'role_deactivate',
      entity: 'role',
      entity_id: id,
      details: { code: existingRole.code },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Delete role API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}