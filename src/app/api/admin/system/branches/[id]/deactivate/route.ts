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

    // Check for dependent records - users assigned
    const { data: userAccess } = await supabase
      .from('user_branch_access')
      .select('id')
      .eq('branch_id', id)
      .eq('is_active', true)
      .limit(1);

    if (userAccess && userAccess.length > 0) {
      return NextResponse.json({ error: 'Cannot deactivate branch with active user assignments. Remove users first.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('branches')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      actor: user?.email || 'system',
      action: 'branch_deactivate',
      entity: 'branch',
      entity_id: id,
      details: {},
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Deactivate branch API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}