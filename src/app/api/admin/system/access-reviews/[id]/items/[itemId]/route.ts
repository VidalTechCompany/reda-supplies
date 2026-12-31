import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const { id, itemId } = await params;

    const body = await request.json();
    const { recommendation, reviewer_comment } = body;

    if (!recommendation || !['confirm', 'revoke', 'modify'].includes(recommendation)) {
      return NextResponse.json({ error: 'Invalid recommendation' }, { status: 400 });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { error } = await supabase
      .from('access_review_items')
      .update({
        recommendation,
        reviewer_comment: reviewer_comment || null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', itemId)
      .eq('batch_id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Check if all items are reviewed; if so, mark batch as completed
    const { data: items } = await supabase
      .from('access_review_items')
      .select('reviewed_at')
      .eq('batch_id', id);

    const allReviewed = (items || []).every((item: { reviewed_at: string | null }) => item.reviewed_at !== null);
    if (allReviewed && (items || []).length > 0) {
      await supabase
        .from('access_review_batches')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', id);
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: user.email,
      action: 'access_review_item_reviewed',
      entity: 'access_review_item',
      entity_id: itemId,
      details: { recommendation, reviewer_comment },
    });

    return NextResponse.json({ success: true, batchCompleted: allReviewed });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Access review item API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
