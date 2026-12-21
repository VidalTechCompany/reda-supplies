import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const { data: branches } = await supabase
      .from('branches')
      .select('id, branch_code, branch_name, branch_type, is_active')
      .eq('is_active', true)
      .order('is_head_office', { ascending: false })
      .order('branch_name');

    return NextResponse.json({ branches: branches || [] });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Active branches API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}