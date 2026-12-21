import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin, requireAdminOrAbove } from '@/lib/rbac/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminOrAbove();
    const supabase = await createServerSupabaseClient();
    const { id } = await params;

    const body = await request.json();
    const allowedFields = [
      'full_name',
      'phone',
      'employee_number',
      'department',
      'position',
      'primary_branch_id',
      'account_status',
      'access_start_date',
      'access_expiry_date',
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

    // Check if employee number already exists
    if (updates.employee_number) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('employee_number', updates.employee_number)
        .neq('id', id)
        .single();
      if (existing) {
        return NextResponse.json({ error: 'Employee number already exists' }, { status: 400 });
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      actor: user?.email || 'system',
      action: 'profile_update',
      entity: 'user',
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
    console.error('Update user profile API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}