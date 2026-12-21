import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const { id } = await params;

    const body = await request.json();
    const allowedFields = [
      'branch_name',
      'branch_type',
      'description',
      'physical_address',
      'county',
      'town',
      'telephone',
      'email',
      'manager_id',
      'is_active',
      'is_head_office',
    ];

    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    // Check if this is head office - only one allowed
    if (updates.is_head_office === true) {
      const { data: existing } = await supabase
        .from('branches')
        .select('id')
        .eq('is_head_office', true)
        .eq('is_active', true)
        .neq('id', id)
        .single();
      if (existing) {
        return NextResponse.json({ error: 'Another head office already exists' }, { status: 400 });
      }
    }

    const { error } = await supabase
      .from('branches')
      .update(updates)
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      actor: user?.email || 'system',
      action: 'branch_update',
      entity: 'branch',
      entity_id: id,
      details: updates,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Update branch API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}