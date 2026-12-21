'use server';

import { createServerSupabaseClient, createAdminClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireSuperAdmin, requireAdminOrAbove } from '@/lib/rbac/auth';
import type { SystemRoleCode } from '@/lib/rbac/types';

export async function inviteStaffMember(formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();
  const adminClient = createAdminClient();

  const fullName = formData.get('full_name') as string;
  const employeeNumber = formData.get('employee_number') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const department = formData.get('department') as string;
  const position = formData.get('position') as string;
  const primaryRole = formData.get('primary_role') as SystemRoleCode;
  const additionalRoles = formData.getAll('additional_roles') as SystemRoleCode[];
  const primaryBranchId = formData.get('primary_branch_id') as string;
  const additionalBranchIds = formData.getAll('additional_branch_ids') as string[];
  const divisionIds = formData.getAll('division_ids') as string[];
  const accountStatus = formData.get('account_status') as string;
  const accessStartDate = formData.get('access_start_date') as string;
  const accessExpiryDate = formData.get('access_expiry_date') as string;

  // Validate required fields
  if (!fullName || !email || !primaryRole || !primaryBranchId) {
    return { error: 'Missing required fields' };
  }

  // Check if employee number already exists
  if (employeeNumber) {
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('employee_number', employeeNumber)
      .single();
    if (existing) {
      return { error: 'Employee number already exists' };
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
    return { error: authError.message };
  }

  const invitedUserId = authData.user?.id;
  if (!invitedUserId) {
    return { error: 'Failed to create user' };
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
      invited_by: user.id,
      invitation_sent_at: new Date().toISOString(),
    })
    .eq('id', invitedUserId);

  if (profileError) {
    console.error('Profile update error:', profileError);
    return { error: 'Failed to update profile' };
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
      assigned_by: user.id,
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
        assigned_by: user.id,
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
    granted_by: user.id,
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
        granted_by: user.id,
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
      granted_by: user.id,
      starts_at: accessStartDate || new Date().toISOString(),
      expires_at: accessExpiryDate || null,
    });
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'staff_invite',
    entity: 'user',
    entity_id: invitedUserId,
    details: { email, primaryRole, primaryBranchId },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath('/admin/system/users/invite');

  return { success: true, userId: invitedUserId };
}

export async function updateUserProfile(userId: string, formData: FormData) {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();

  const updates: Record<string, unknown> = {};
  
  const fullName = formData.get('full_name') as string;
  if (fullName) updates.full_name = fullName;

  const phone = formData.get('phone') as string;
  if (phone) updates.phone = phone;

  const department = formData.get('department') as string;
  if (department) updates.department = department;

  const position = formData.get('position') as string;
  if (position) updates.position = position;

  const primaryBranchId = formData.get('primary_branch_id') as string;
  if (primaryBranchId) updates.primary_branch_id = primaryBranchId;

  const accountStatus = formData.get('account_status') as string;
  if (accountStatus) updates.account_status = accountStatus;

  const accessExpiryDate = formData.get('access_expiry_date') as string;
  if (accessExpiryDate) updates.access_expiry_date = accessExpiryDate;

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'profile_update',
    entity: 'user',
    entity_id: userId,
    details: updates,
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function assignUserRole(userId: string, roleCode: SystemRoleCode, expiresAt?: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { data: roleData } = await supabase
    .from('system_roles')
    .select('id')
    .eq('code', roleCode)
    .single();

  if (!roleData) {
    return { error: 'Role not found' };
  }

  const { error } = await supabase.from('user_role_assignments').upsert({
    user_id: userId,
    role_id: roleData.id,
    assigned_by: user.id,
    starts_at: new Date().toISOString(),
    expires_at: expiresAt || null,
    is_active: true,
  }, { onConflict: 'user_id,role_id' });

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_assign',
    entity: 'user_role',
    entity_id: userId,
    details: { roleCode },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function removeUserRole(userId: string, roleCode: SystemRoleCode) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { data: roleData } = await supabase
    .from('system_roles')
    .select('id')
    .eq('code', roleCode)
    .single();

  if (!roleData) {
    return { error: 'Role not found' };
  }

  // Prevent removing SUPER_ADMIN from self
  if (user.id === userId && roleCode === 'SUPER_ADMIN') {
    return { error: 'Cannot remove your own Super Admin role' };
  }

  const { error } = await supabase
    .from('user_role_assignments')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('role_id', roleData.id);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_remove',
    entity: 'user_role',
    entity_id: userId,
    details: { roleCode },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function assignUserBranch(
  userId: string,
  branchId: string,
  options: {
    accessLevel?: 'standard' | 'manager' | 'admin';
    isPrimary?: boolean;
    expiresAt?: string;
  } = {}
) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // If setting as primary, unset other primary branches
  if (options.isPrimary) {
    await supabase
      .from('user_branch_access')
      .update({ is_primary: false })
      .eq('user_id', userId)
      .eq('is_primary', true);
  }

  const { error } = await supabase.from('user_branch_access').upsert({
    user_id: userId,
    branch_id: branchId,
    access_level: options.accessLevel || 'standard',
    is_primary: options.isPrimary || false,
    granted_by: user.id,
    starts_at: new Date().toISOString(),
    expires_at: options.expiresAt || null,
    is_active: true,
  }, { onConflict: 'user_id,branch_id' });

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_assign',
    entity: 'user_branch',
    entity_id: userId,
    details: { branchId, ...options },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath('/admin/system/branch-access');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function removeUserBranch(userId: string, branchId: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from('user_branch_access')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('branch_id', branchId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_remove',
    entity: 'user_branch',
    entity_id: userId,
    details: { branchId },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath('/admin/system/branch-access');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function assignUserDivision(
  userId: string,
  divisionId: string,
  options: {
    accessLevel?: 'standard' | 'manager' | 'admin';
    expiresAt?: string;
  } = {}
) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from('user_division_access').upsert({
    user_id: userId,
    division_id: divisionId,
    access_level: options.accessLevel || 'standard',
    granted_by: user.id,
    starts_at: new Date().toISOString(),
    expires_at: options.expiresAt || null,
    is_active: true,
  }, { onConflict: 'user_id,division_id' });

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'division_assign',
    entity: 'user_division',
    entity_id: userId,
    details: { divisionId, ...options },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath('/admin/system/division-access');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function removeUserDivision(userId: string, divisionId: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from('user_division_access')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('division_id', divisionId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'division_remove',
    entity: 'user_division',
    entity_id: userId,
    details: { divisionId },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath('/admin/system/division-access');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function setUserPermissionOverride(
  userId: string,
  permissionCode: string,
  effect: 'ALLOW' | 'DENY',
  options: {
    branchId?: string;
    divisionId?: string;
    reason: string;
    expiresAt?: string;
  }
) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { data: permData } = await supabase
    .from('permissions')
    .select('id')
    .eq('code', permissionCode)
    .single();

  if (!permData) {
    return { error: 'Permission not found' };
  }

  const { error } = await supabase.from('user_permission_overrides').upsert({
    user_id: userId,
    permission_id: permData.id,
    effect,
    branch_id: options.branchId || null,
    division_id: options.divisionId || null,
    reason: options.reason,
    granted_by: user.id,
    starts_at: new Date().toISOString(),
    expires_at: options.expiresAt || null,
    is_active: true,
  }, { onConflict: 'user_id,permission_id,branch_id,division_id' });

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'permission_override',
    entity: 'user_permission',
    entity_id: userId,
    details: { permissionCode, effect, ...options },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function removeUserPermissionOverride(userId: string, permissionCode: string, branchId?: string, divisionId?: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { data: permData } = await supabase
    .from('permissions')
    .select('id')
    .eq('code', permissionCode)
    .single();

  if (!permData) {
    return { error: 'Permission not found' };
  }

  let query = supabase
    .from('user_permission_overrides')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('permission_id', permData.id);

  if (branchId) query = query.eq('branch_id', branchId);
  if (divisionId) query = query.eq('division_id', divisionId);

  const { error } = await query;

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'permission_override_remove',
    entity: 'user_permission',
    entity_id: userId,
    details: { permissionCode, branchId, divisionId },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function suspendUser(userId: string, reason: string) {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();
  const adminClient = createAdminClient();

  const { error } = await supabase
    .from('profiles')
    .update({ account_status: 'suspended' })
    .eq('id', userId);

  if (error) {
    return { error: error.message };
  }

  // Revoke all sessions
  await adminClient.auth.admin.signOut(userId);

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'user_suspend',
    entity: 'user',
    entity_id: userId,
    details: { reason },
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function activateUser(userId: string) {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from('profiles')
    .update({ account_status: 'active' })
    .eq('id', userId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'user_activate',
    entity: 'user',
    entity_id: userId,
    details: {},
  });

  revalidatePath('/admin/system/user-management');
  revalidatePath(`/admin/system/users/${userId}`);

  return { success: true };
}

export async function revokeUserSessions(userId: string) {
  const user = await requireAdminOrAbove();
  const adminClient = createAdminClient();
  const supabase = await createServerSupabaseClient();

  await adminClient.auth.admin.signOut(userId);

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'sessions_revoke',
    entity: 'user',
    entity_id: userId,
    details: {},
  });

  return { success: true };
}