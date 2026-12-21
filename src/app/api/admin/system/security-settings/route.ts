import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const body = await request.json();

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Store settings in the settings table (extend it with security settings)
    const { error } = await supabase
      .from('settings')
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: user.email,
      action: 'security_settings_update',
      entity: 'settings',
      entity_id: '1',
      details: body,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Update security settings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}