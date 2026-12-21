import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const { data: permissions } = await supabase
      .from('permissions')
      .select('*')
      .order('module')
      .order('action')
      .order('code');

    return NextResponse.json({ permissions: permissions || [] });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Permissions API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}