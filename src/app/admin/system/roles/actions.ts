'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireSuperAdmin } from '@/lib/rbac/auth';
import type { SystemRoleCode } from '@/lib/rbac/types';

export async function createCustomRole(formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const code = formData.get('code') as string;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const sortOrder = parseInt(formData.get('sort_order') as string) || 100;

  if (!code || !name) {
    return { error: 'Code and name are required' };
  }

  // Validate code format
  if (!/^[A-Z_][A-Z0-9_]*$/.test(code)) {
    return { error: 'Code must be uppercase with underscores only' };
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
      return { error: 'Role code already exists' };
    }
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_create',
    entity: 'role',
    entity_id: data.id,
    details: { code, name },
  });

  revalidatePath('/admin/system/roles');

  return { success: true, role: data };
}

export async function updateCustomRole(roleId: string, formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Check if role is a system role
  const { data: existingRole } = await supabase
    .from('system_roles')
    .select('role_type')
    .eq('id', roleId)
    .single();

  if (existingRole?.role_type === 'system') {
    return { error: 'Cannot modify system roles' };
  }

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const isActive = formData.get('is_active') === 'true';
  const sortOrder = parseInt(formData.get('sort_order') as string) || 100;

  const updates: Record<string, unknown> = {};
  if (name) updates.name = name;
  if (description !== undefined) updates.description = description;
  updates.is_active = isActive;
  updates.sort_order = sortOrder;

  const { error } = await supabase
    .from('system_roles')
    .update(updates)
    .eq('id', roleId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_update',
    entity: 'role',
    entity_id: roleId,
    details: updates,
  });

  revalidatePath('/admin/system/roles');
  revalidatePath(`/admin/system/roles/${roleId}`);

  return { success: true };
}

export async function cloneRole(roleId: string, newCode: string, newName: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Get source role
  const { data: sourceRole } = await supabase
    .from('system_roles')
    .select('*')
    .eq('id', roleId)
    .single();

  if (!sourceRole) {
    return { error: 'Source role not found' };
  }

  // Create new role
  const { data: newRole, error: roleError } = await supabase
    .from('system_roles')
    .insert({
      code: newCode,
      name: newName,
      description: sourceRole.description,
      role_type: 'custom',
      sort_order: sourceRole.sort_order + 1,
    })
    .select()
    .single();

  if (roleError) {
    if (roleError.code === '23505') {
      return { error: 'Role code already exists' };
    }
    return { error: roleError.message };
  }

  // Copy permissions
  const { data: permissions } = await supabase
    .from('role_permissions')
    .select('permission_id')
    .eq('role_id', roleId);

  if (permissions && permissions.length > 0) {
    const rolePerms = permissions.map(p => ({
      role_id: newRole.id,
      permission_id: p.permission_id,
    }));

    const { error: permError } = await supabase
      .from('role_permissions')
      .insert(rolePerms);

    if (permError) {
      return { error: permError.message };
    }
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_clone',
    entity: 'role',
    entity_id: newRole.id,
    details: { sourceRoleId: roleId, newCode, newName },
  });

  revalidatePath('/admin/system/roles');

  return { success: true, role: newRole };
}

export async function deleteCustomRole(roleId: string) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Check if role is a system role
  const { data: existingRole } = await supabase
    .from('system_roles')
    .select('role_type, code')
    .eq('id', roleId)
    .single();

  if (existingRole?.role_type === 'system') {
    return { error: 'Cannot delete system roles' };
  }

  // Check if role is assigned to any users
  const { data: assignments } = await supabase
    .from('user_role_assignments')
    .select('id')
    .eq('role_id', roleId)
    .eq('is_active', true)
    .limit(1);

  if (assignments && assignments.length > 0) {
    return { error: 'Cannot delete role with active assignments. Deactivate first.' };
  }

  // Soft delete - deactivate
  const { error } = await supabase
    .from('system_roles')
    .update({ is_active: false })
    .eq('id', roleId);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_deactivate',
    entity: 'role',
    entity_id: roleId,
    details: { code: existingRole?.code },
  });

  revalidatePath('/admin/system/roles');

  return { success: true };
}

export async function assignPermissionsToRole(roleId: string, permissionCodes: string[]) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  // Check if role is a system role (SUPER_ADMIN permissions cannot be modified)
  const { data: role } = await supabase
    .from('system_roles')
    .select('code, role_type')
    .eq('id', roleId)
    .single();

  if (role?.code === 'SUPER_ADMIN') {
    return { error: 'Cannot modify SUPER_ADMIN permissions' };
  }

  // Get permission IDs
  const { data: permissions } = await supabase
    .from('permissions')
    .select('id, code')
    .in('code', permissionCodes);

  if (!permissions || permissions.length !== permissionCodes.length) {
    return { error: 'Some permissions not found' };
  }

  // Remove existing permissions
  await supabase
    .from('role_permissions')
    .delete()
    .eq('role_id', roleId);

  // Insert new permissions
  const rolePerms = permissions.map(p => ({
    role_id: roleId,
    permission_id: p.id,
  }));

  const { error } = await supabase
    .from('role_permissions')
    .insert(rolePerms);

  if (error) {
    return { error: error.message };
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'role_permissions_update',
    entity: 'role_permissions',
    entity_id: roleId,
    details: { permissionCodes },
  });

  revalidatePath('/admin/system/roles');
  revalidatePath(`/admin/system/roles/${roleId}`);

  return { success: true };
}

export async function createPermissionTemplate(formData: FormData) {
  const user = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const permissionCodes = JSON.parse(formData.get('permission_codes') as string) as string[];

  if (!name || !permissionCodes.length) {
    return { error: 'Name and permissions are required' };
  }

  // Store as a custom role with template flag
  const { data, error } = await supabase
    .from('system_roles')
    .insert({
      code: `TEMPLATE_${name.toUpperCase().replace(/\s+/g, '_')}`,
      name: `[Template] ${name}`,
      description,
      role_type: 'custom',
      is_active: false, // Templates are inactive by default
      sort_order: 1000,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Assign permissions
  const { data: permissions } = await supabase
    .from('permissions')
    .select('id')
    .in('code', permissionCodes);

  if (permissions && permissions.length > 0) {
    const rolePerms = permissions.map(p => ({
      role_id: data.id,
      permission_id: p.id,
    }));

    await supabase.from('role_permissions').insert(rolePerms);
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor: user.email,
    action: 'template_create',
    entity: 'role_template',
    entity_id: data.id,
    details: { name, permissionCodes },
  });

  revalidatePath('/admin/system/permission-templates');

  return { success: true, template: data };
}