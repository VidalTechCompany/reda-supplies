import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET() {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const { data: users } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        employee_number,
        department,
        position,
        primary_branch_id,
        branches!primary_branch_id (
          branch_name,
          branch_code
        ),
        user_role_assignments!inner (
          role_id,
          system_roles!inner (
            code,
            name
          )
        ),
        user_branch_access (
          branch_id,
          access_level,
          is_primary,
          branches!inner (
            branch_name,
            branch_code
          )
        )
      `)
      .order('full_name');

    const usersWithAccess = (users || []).map(user => ({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      employee_number: user.employee_number,
      department: user.department,
      position: user.position,
      primary_branch_id: user.primary_branch_id,
      primary_branch_name: user.branches?.[0]?.branch_name,
      primary_branch_code: user.branches?.[0]?.branch_code,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      roles: (user.user_role_assignments || []).map((ra: any) => ({
        code: ra.system_roles.code,
        name: ra.system_roles.name,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      branch_access: (user.user_branch_access || []).map((ba: any) => ({
        branch_id: ba.branch_id,
        branch_name: ba.branches?.[0]?.branch_name,
        branch_code: ba.branches?.[0]?.branch_code,
        is_primary: ba.is_primary,
        access_level: ba.access_level,
      })),
    }));

    return NextResponse.json({ users: usersWithAccess });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Branch access users API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}