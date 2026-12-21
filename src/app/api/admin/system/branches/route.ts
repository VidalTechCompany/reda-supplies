import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const formData = await request.formData();
    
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
      return NextResponse.json({ error: 'Branch code, name, and type are required' }, { status: 400 });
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
        return NextResponse.json({ error: 'A head office already exists' }, { status: 400 });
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
        return NextResponse.json({ error: 'Branch code already exists' }, { status: 400 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      actor: 'system', // Will be updated with actual admin email
      action: 'branch_create',
      entity: 'branch',
      entity_id: data.id,
      details: { branchCode, branchName, branchType },
    });

    return NextResponse.json({ success: true, branch: data });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create branch API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}