import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const { data: batches, error } = await supabase
      .from('access_review_batches')
      .select('id, name, description, status, reviewer_id, started_at, completed_at, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: profiles } = await supabase.from('profiles').select('id, full_name');
    const nameById = new Map<string, string>(
      (profiles || []).map((profile: { id: string; full_name: string | null }) => [profile.id, profile.full_name || '—'])
    );

    const { data: items } = await supabase.from('access_review_items').select('batch_id, reviewed_at');
    const itemCounts: Record<string, number> = {};
    const completedCounts: Record<string, number> = {};
    for (const item of items || []) {
      itemCounts[item.batch_id] = (itemCounts[item.batch_id] || 0) + 1;
      if (item.reviewed_at) {
        completedCounts[item.batch_id] = (completedCounts[item.batch_id] || 0) + 1;
      }
    }

    return NextResponse.json({
      batches: (batches || []).map((batch: {
        id: string;
        name: string;
        description: string | null;
        status: string;
        reviewer_id: string;
        started_at: string | null;
        completed_at: string | null;
        created_at: string;
      }) => ({
        id: batch.id,
        name: batch.name,
        description: batch.description ?? null,
        status: batch.status,
        reviewer_id: batch.reviewer_id,
        reviewer_name: nameById.get(batch.reviewer_id) || '—',
        item_count: itemCounts[batch.id] || 0,
        completed_count: completedCounts[batch.id] || 0,
        started_at: batch.started_at,
        completed_at: batch.completed_at,
        created_at: batch.created_at,
      })),
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Access reviews API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('access_review_batches')
      .insert({
        name,
        description,
        reviewer_id: user.id,
        status: 'draft',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Auto-generate review items for all users
    const { data: profiles } = await supabase.from('profiles').select('id');
    const userIds = (profiles || []).map((p: { id: string }) => p.id);

    const reviewItems = userIds.map((uid: string) => ({
      batch_id: data.id,
      user_id: uid,
      role_assignments: [],
      branch_assignments: [],
      division_assignments: [],
      permission_overrides: [],
    }));

    if (reviewItems.length > 0) {
      await supabase.from('access_review_items').insert(reviewItems);
    }

    // Activate the batch
    await supabase
      .from('access_review_batches')
      .update({ status: 'active', started_at: new Date().toISOString() })
      .eq('id', data.id);

    data.status = 'active';
    data.started_at = new Date().toISOString();

    return NextResponse.json({ success: true, batch: data });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create access review API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
