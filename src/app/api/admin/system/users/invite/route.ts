import { createServerSupabaseClient, createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();
    const adminClient = createAdminClient();

    const formData = await request.formData();
    
    const fullName = formData.get('full_name') as string;
    const employeeNumber = formData.get('employee_number') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const department = formData.get('department') as string;
    const position = formData.get('position') as string;
    const primaryRole = formData.get('primary_role') as string;
    const additionalRoles = formData.getAll('additional_roles') as string[];
    const primaryBranchId = formData.get('primary_branch_id') as string;
    const additionalBranchIds = formData.getAll('additional_branch_ids') as string[];
    const divisionIds = formData.getAll('division_ids') as string[];
    const accountStatus = formData.get('account_status') as string;
    const accessStartDate = formData.get('access_start_date') as string;
    const accessExpiryDate = formData.get('access_expiry_date') as string;

    // Validate required fields
    if (!fullName || !email || !primaryRole || !primaryBranchId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if employee number already exists
    if (employeeNumber) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('employee_number', employeeNumber)
        .single();
      if (existing) {
        return NextResponse.json({ error: 'Employee number already exists' }, { status: 400 });
      }
    }

    // Create auth user with invitation
    const { data: authData, error: authError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: {
        full_name: fullName,
        employee_number: employeeNumber,
        department,
        position,
      },
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    });

    if (authError) {
      console.error('Invite error:', authError);
      return NextResponse.json({ error: authError.message }, { status: 500 });
    }

    const invitedUserId = authData.user?.id;
    if (!invitedUserId) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }

    // Update profile with extended fields
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone,
        employee_number: employeeNumber,
        department,
        position,
        primary_branch_id: primaryBranchId,
        account_status: accountStatus || 'pending_invitation',
        access_start_date: accessStartDate || new Date().toISOString(),
        access_expiry_date: accessExpiryDate || null,
        invitation_sent_at: new Date().toISOString(),
      })
      .eq('id', invitedUserId);

    if (profileError) {
      console.error('Profile update error:', profileError);
      return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }

    // Assign primary role
    const { data: roleData } = await supabase
      .from('system_roles')
      .select('id')
      .eq('code', primaryRole)
      .single();

    if (roleData) {
      await supabase.from('user_role_assignments').insert({
        user_id: invitedUserId,
        role_id: roleData.id,
        starts_at: accessStartDate || new Date().toISOString(),
        expires_at: accessExpiryDate || null,
      });
    }

    // Assign additional roles
    for (const roleCode of additionalRoles) {
      const { data: addRoleData } = await supabase
        .from('system_roles')
        .select('id')
        .eq('code', roleCode)
        .single();
      if (addRoleData) {
        await supabase.from('user_role_assignments').insert({
          user_id: invitedUserId,
          role_id: addRoleData.id,
          starts_at: accessStartDate || new Date().toISOString(),
          expires_at: accessExpiryDate || null,
        });
      }
    }

    // Assign primary branch
    await supabase.from('user_branch_access').insert({
      user_id: invitedUserId,
      branch_id: primaryBranchId,
      access_level: primaryRole === 'MANAGER' ? 'manager' : 'standard',
      is_primary: true,
      starts_at: accessStartDate || new Date().toISOString(),
      expires_at: accessExpiryDate || null,
    });

    // Assign additional branches
    for (const branchId of additionalBranchIds) {
      if (branchId !== primaryBranchId) {
        await supabase.from('user_branch_access').insert({
          user_id: invitedUserId,
          branch_id: branchId,
          access_level: 'standard',
          is_primary: false,
          starts_at: accessStartDate || new Date().toISOString(),
          expires_at: accessExpiryDate || null,
        });
      }
    }

    // Assign divisions
    for (const divisionId of divisionIds) {
      await supabase.from('user_division_access').insert({
        user_id: invitedUserId,
        division_id: divisionId,
        access_level: primaryRole === 'MANAGER' ? 'manager' : 'standard',
        starts_at: accessStartDate || new Date().toISOString(),
        expires_at: accessExpiryDate || null,
      });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: email, // Will be updated with actual admin email
      action: 'staff_invite',
      entity: 'user',
      entity_id: invitedUserId,
      details: { email, primaryRole, primaryBranchId },
    });

    return NextResponse.json({ success: true, userId: invitedUserId });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Invite staff API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}