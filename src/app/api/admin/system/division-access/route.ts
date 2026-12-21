import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const body = await request.json();
    const { user_id, division_id, access_level, expires_at } = body;

    if (!user_id || !division_id) {
      return NextResponse.json({ error: 'User ID and Division ID are required' }, { status: 400 });
    }

    const { data, error } = await supabase.from('user_division_access').upsert({
      user_id,
      division_id,
      access_level: access_level || 'standard',
      starts_at: new Date().toISOString(),
      expires_at: expires_at || null,
      is_active: true,
    }, { onConflict: 'user_id,division_id' })
    .select()
    .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system',
      action: 'division_assign',
      entity: 'user_division',
      entity_id: user_id,
      details: { division_id, access_level },
    });

    return NextResponse.json({ success: true, assignment: data });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create division access API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}