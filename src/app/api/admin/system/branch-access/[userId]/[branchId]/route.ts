import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ userId: string; branchId: string }> }
) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const { userId, branchId } = await params;

    const { error } = await supabase
      .from('user_branch_access')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('branch_id', branchId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system',
      action: 'branch_remove',
      entity: 'user_branch',
      entity_id: userId,
      details: { branchId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Remove branch access API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}