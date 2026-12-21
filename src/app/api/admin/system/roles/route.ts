import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const formData = await request.formData();
    
    const code = formData.get('code') as string;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const sortOrder = parseInt(formData.get('sort_order') as string) || 100;

    if (!code || !name) {
      return NextResponse.json({ error: 'Code and name are required' }, { status: 400 });
    }

    // Validate code format
    if (!/^[A-Z_][A-Z0-9_]*$/.test(code)) {
      return NextResponse.json({ error: 'Code must be uppercase with underscores only' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('system_roles')
      .insert({
        code,
        name,
        description,
        role_type: 'custom',
        sort_order: sortOrder,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'Role code already exists' }, { status: 400 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system',
      action: 'role_create',
      entity: 'role',
      entity_id: data.id,
      details: { code, name },
    });

    return NextResponse.json({ success: true, role: data });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create role API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}