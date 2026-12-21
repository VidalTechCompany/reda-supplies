import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const body = await request.json();
    const { user_id, branch_id, access_level, is_primary, expires_at } = body;

    if (!user_id || !branch_id) {
      return NextResponse.json({ error: 'User ID and Branch ID are required' }, { status: 400 });
    }

    // If setting as primary, unset other primary branches
    if (is_primary) {
      await supabase
        .from('user_branch_access')
        .update({ is_primary: false })
        .eq('user_id', user_id)
        .eq('is_primary', true);
    }

    const { data, error } = await supabase.from('user_branch_access').upsert({
      user_id,
      branch_id,
      access_level: access_level || 'standard',
      is_primary: is_primary || false,
      starts_at: new Date().toISOString(),
      expires_at: expires_at || null,
      is_active: true,
    }, { onConflict: 'user_id,branch_id' })
    .select()
    .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // If this is the primary branch, also update the profile
    if (is_primary) {
      await supabase
        .from('profiles')
        .update({ primary_branch_id: branch_id })
        .eq('id', user_id);
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system',
      action: 'branch_assign',
      entity: 'user_branch',
      entity_id: user_id,
      details: { branch_id, access_level, is_primary },
    });

    return NextResponse.json({ success: true, assignment: data });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create branch access API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}