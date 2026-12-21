import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin, requireDirectorOrAbove } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireDirectorOrAbove();
    const supabase = await createServerSupabaseClient();

    const { data: requests } = await supabase
      .from('approval_requests')
      .select(`
        *,
        requesting_user:requesting_user_id (
          id,
          full_name,
          email
        ),
        affected_user:affected_user_id (
          id,
          full_name,
          email
        ),
        approval_actions (
          id,
          approver_id,
          action,
          comment,
          created_at,
          approver:approver_id (
            full_name,
            email
          )
        )
      `)
      .order('created_at', { ascending: false });

    return NextResponse.json({ requests: requests || [] });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Approvals API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}