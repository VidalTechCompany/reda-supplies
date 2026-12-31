import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireDirectorOrAbove } from '@/lib/rbac/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireDirectorOrAbove();
    const supabase = await createServerSupabaseClient();
    const { id } = await params;

    const body = await request.json();
    const { action, comment } = body;

    if (!action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (action === 'reject' && !comment) {
      return NextResponse.json({ error: 'Comment is required for rejection' }, { status: 400 });
    }

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the request
    const { data: approvalRequest } = await supabase
      .from('approval_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (!approvalRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (approvalRequest.status !== 'pending') {
      return NextResponse.json({ error: 'Request is not pending' }, { status: 400 });
    }

    // Prevent requester from approving/rejecting their own request (two-person approval)
    if (approvalRequest.requesting_user_id === user.id) {
      return NextResponse.json({ error: 'You cannot review your own request' }, { status: 403 });
    }

    // Check if user already approved/rejected
    const { data: existingAction } = await supabase
      .from('approval_actions')
      .select('id')
      .eq('approval_request_id', id)
      .eq('approver_id', user.id)
      .single();

    if (existingAction) {
      return NextResponse.json({ error: 'You have already reviewed this request' }, { status: 400 });
    }

    // For two-person approval (required_approvals >= 2), ensure distinct approvers
    if (approvalRequest.required_approvals >= 2 && action === 'approve') {
      const { data: existingApprovals } = await supabase
        .from('approval_actions')
        .select('approver_id')
        .eq('approval_request_id', id)
        .eq('action', 'approve');
      const distinctApprovers = new Set((existingApprovals || []).map((a: { approver_id: string }) => a.approver_id));
      if (distinctApprovers.has(user.id)) {
        return NextResponse.json({ error: 'You have already approved this request' }, { status: 400 });
      }
    }

    // Insert approval action
    const { error: actionError } = await supabase
      .from('approval_actions')
      .insert({
        approval_request_id: id,
        approver_id: user.id,
        action,
        comment: comment || null,
      });

    if (actionError) {
      return NextResponse.json({ error: actionError.message }, { status: 500 });
    }

    // Update request status
    const newReceivedApprovals = approvalRequest.received_approvals + 1;
    let newStatus = approvalRequest.status;

    if (action === 'reject') {
      newStatus = 'rejected';
    } else if (newReceivedApprovals >= approvalRequest.required_approvals) {
      newStatus = 'approved';
    }

    const { error: updateError } = await supabase
      .from('approval_requests')
      .update({
        status: newStatus,
        received_approvals: newReceivedApprovals,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: user.email,
      action: `approval_${action}`,
      entity: 'approval_request',
      entity_id: id,
      details: { action, comment },
    });

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Review approval API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
