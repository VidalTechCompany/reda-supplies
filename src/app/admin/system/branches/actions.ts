'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireSuperAdmin, requireAdminOrAbove } from '@/lib/rbac/auth';

export async function createBranch(formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const branchCode = formData.get('branch_code') as string;
  const branchName = formData.get('branch_name') as string;
  const branchType = formData.get('branch_type') as string;
  const description = formData.get('description') as string;
  const physicalAddress = formData.get('physical_address') as string;
  const county = formData.get('county') as string;
  const town = formData.get('town') as string;
  const telephone = formData.get('telephone') as string;
  const email = formData.get('email') as string;
  const managerId = formData.get('manager_id') as string;
  const isHeadOffice = formData.get('is_head_office') === 'true';

  if (!branchCode || !branchName || !branchType) {
    return { error: 'Branch code, name, and type are required' };
  }

  // Check if this is head office - only one allowed
  if (isHeadOffice) {
    const { data: existing } = await supabase
      .from('branches')
      .select('id')
      .eq('is_head_office', true)
      .eq('is_active', true)
      .single();
    if (existing) {
      return { error: 'A head office already exists' };
    }
  }

  const { data, error } = await supabase
    .from('branches')
    .insert({
      branch_code: branchCode.toUpperCase(),
      branch_name: branchName,
      branch_type: branchType,
      description,
      physical_address: physicalAddress,
      county,
      town,
      telephone,
      email,
      manager_id: managerId || null,
      is_head_office: isHeadOffice,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { error: 'Branch code already exists' };
    }
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_create',
    entity: 'branch',
    entity_id: data.id,
    details: { branchCode, branchName, branchType },
  });

  revalidatePath('/admin/system/branches');

  return { success: true, branch: data };
}

export async function updateBranch(branchId: string, formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const updates: Record<string, unknown> = {};

  const branchName = formData.get('branch_name') as string;
  if (branchName) updates.branch_name = branchName;

  const branchType = formData.get('branch_type') as string;
  if (branchType) updates.branch_type = branchType;

  const description = formData.get('description') as string;
  if (description !== undefined) updates.description = description;

  const physicalAddress = formData.get('physical_address') as string;
  if (physicalAddress !== undefined) updates.physical_address = physicalAddress;

  const county = formData.get('county') as string;
  if (county !== undefined) updates.county = county;

  const town = formData.get('town') as string;
  if (town !== undefined) updates.town = town;

  const telephone = formData.get('telephone') as string;
  if (telephone !== undefined) updates.telephone = telephone;

  const email = formData.get('email') as string;
  if (email !== undefined) updates.email = email;

  const managerId = formData.get('manager_id') as string;
  if (managerId !== undefined) updates.manager_id = managerId || null;

  const isActive = formData.get('is_active');
  if (isActive !== null) updates.is_active = isActive === 'true';

  const isHeadOffice = formData.get('is_head_office');
  if (isHeadOffice !== null) {
    if (isHeadOffice === 'true') {
      // Check if another head office exists
      const { data: existing } = await supabase
        .from('branches')
        .select('id')
        .eq('is_head_office', true)
        .eq('is_active', true)
        .neq('id', branchId)
        .single();
      if (existing) {
        return { error: 'Another head office already exists' };
      }
    }
    updates.is_head_office = isHeadOffice === 'true';
  }

  const { error } = await supabase
    .from('branches')
    .update(updates)
    .eq('id', branchId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_update',
    entity: 'branch',
    entity_id: branchId,
    details: updates,
  });

  revalidatePath('/admin/system/branches');
  revalidatePath(`/admin/system/branches/${branchId}`);

  return { success: true };
}

export async function deactivateBranch(branchId: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Check for dependent records
  const { data: items } = await supabase
    .from('items')
    .select('id')
    .eq('division_id', 'TREE_NURSERY')
    .limit(1);
  // Actually check if branch has users assigned
  const { data: userAccess } = await supabase
    .from('user_branch_access')
    .select('id')
    .eq('branch_id', branchId)
    .eq('is_active', true)
    .limit(1);

  if (userAccess && userAccess.length > 0) {
    return { error: 'Cannot deactivate branch with active user assignments. Remove users first.' };
  }

  const { error } = await supabase
    .from('branches')
    .update({ is_active: false })
    .eq('id', branchId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_deactivate',
    entity: 'branch',
    entity_id: branchId,
    details: {},
  });

  revalidatePath('/admin/system/branches');

  return { success: true };
}

export async function assignBranchDivisions(branchId: string, divisionIds: string[]) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Remove existing assignments
  await supabase
    .from('branch_divisions')
    .delete()
    .eq('branch_id', branchId);

  // Insert new assignments
  if (divisionIds.length > 0) {
    const branchDivs = divisionIds.map(divisionId => ({
      branch_id: branchId,
      division_id: divisionId,
      is_active: true,
    }));

    const { error } = await supabase
      .from('branch_divisions')
      .insert(branchDivs);

    if (error) {
      return { error: error.message };
    }
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'branch_divisions_update',
    entity: 'branch_divisions',
    entity_id: branchId,
    details: { divisionIds },
  });

  revalidatePath('/admin/system/branches');
  revalidatePath(`/admin/system/branches/${branchId}`);

  return { success: true };
}

export async function getBranchesWithDetails() {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();

  const { data: branches } = await supabase
    .from('branches')
    .select(`
      *,
      manager:manager_id (
        id,
        full_name,
        email
      ),
      divisions:branch_divisions (
        division_id,
        divisions!inner (
          code,
          name
        )
      ),
      user_count:user_branch_access!branch_id (count),
      item_count:items!division_id (count)
    `)
    .order('is_head_office', { ascending: false })
    .order('branch_name');

  return branches || [];
}

export async function getBranchById(branchId: string) {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();

  const { data: branch } = await supabase
    .from('branches')
    .select(`
      *,
      manager:manager_id (
        id,
        full_name,
        email
      ),
      divisions:branch_divisions (
        division_id,
        is_active,
        divisions!inner (
          code,
          name
        )
      )
    `)
    .eq('id', branchId)
    .single();

  return branch;
}

export async function getBranchUsers(branchId: string) {
  const user = await requireAdminOrAbove();
  const supabase = await createServerSupabaseClient();

  const { data: users } = await supabase
    .from('user_branch_access')
    .select(`
      *,
      user:user_id (
        id,
        full_name,
        email,
        employee_number,
        department,
        position,
        account_status,
        last_login_at
      ),
      role_assignments:user_role_assignments!user_id (
        role_id,
        system_roles!inner (
          code,
          name
        )
      )
    `)
    .eq('branch_id', branchId)
    .eq('is_active', true);

  return users || [];
}