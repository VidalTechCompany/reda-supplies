import { createServerSupabaseClient, createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// This is a one-time bootstrap endpoint to assign SUPER_ADMIN role to Vidal
// Should only be accessible during initial setup
export async function POST() {
  try {
    const supabase = await createServerSupabaseClient();
    const adminClient = createAdminClient();

    // Get the current authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is Vidal (by email)
    // This is a safety check - only allow bootstrap for Vidal's email
    const VIDAL_EMAIL = process.env.SUPER_ADMIN_EMAIL || 'vidal@redasupplies.com';
    if (user.email !== VIDAL_EMAIL) {
      return NextResponse.json({ error: 'Only the designated Super Admin can bootstrap' }, { status: 403 });
    }

    // Check if user already has SUPER_ADMIN role
    const { data: existingRole } = await supabase
      .from('user_role_assignments')
      .select(`
        role_id,
        system_roles!inner (code)
      `)
      .eq('user_id', user.id)
      .eq('system_roles.code', 'SUPER_ADMIN')
      .eq('is_active', true)
      .single();

    if (existingRole) {
      return NextResponse.json({ success: true, message: 'SUPER_ADMIN role already assigned' });
    }

    // Get the SUPER_ADMIN role ID
    const { data: superAdminRole } = await supabase
      .from('system_roles')
      .select('id')
      .eq('code', 'SUPER_ADMIN')
      .single();

    if (!superAdminRole) {
      return NextResponse.json({ error: 'SUPER_ADMIN role not found in system_roles' }, { status: 500 });
    }

    // Assign SUPER_ADMIN role to Vidal
    const { error: assignError } = await supabase
      .from('user_role_assignments')
      .insert({
        user_id: user.id,
        role_id: superAdminRole.id,
        assigned_by: user.id, // Self-assigned during bootstrap
        starts_at: new Date().toISOString(),
      });

    if (assignError) {
      return NextResponse.json({ error: assignError.message }, { status: 500 });
    }

    // Also assign primary branch (Head Office)
    const { data: headOffice } = await supabase
      .from('branches')
      .select('id')
      .eq('is_head_office', true)
      .eq('is_active', true)
      .single();

    if (headOffice) {
      await supabase.from('user_branch_access').upsert({
        user_id: user.id,
        branch_id: headOffice.id,
        access_level: 'admin',
        is_primary: true,
        starts_at: new Date().toISOString(),
      }, { onConflict: 'user_id,branch_id' });

      // Update profile with primary branch
      await supabase
        .from('profiles')
        .update({ 
          primary_branch_id: headOffice.id,
          account_status: 'active',
          access_start_date: new Date().toISOString(),
        })
        .eq('id', user.id);
    }

    // Assign all divisions to Super Admin (hardcoded division codes)
    const divisionCodes = ['TREE_NURSERY', 'SEEDLINGS', 'FARM_INPUTS'];
    
    for (const divisionCode of divisionCodes) {
      await supabase.from('user_division_access').upsert({
        user_id: user.id,
        division_id: divisionCode,
        access_level: 'admin',
        starts_at: new Date().toISOString(),
      }, { onConflict: 'user_id,division_id' });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: user.email,
      action: 'super_admin_bootstrap',
      entity: 'user_role',
      entity_id: user.id,
      details: { role: 'SUPER_ADMIN' },
    });

    return NextResponse.json({ 
      success: true, 
      message: 'SUPER_ADMIN role assigned successfully. Please refresh the page.' 
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}