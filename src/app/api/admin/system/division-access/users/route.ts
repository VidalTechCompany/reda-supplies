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
        user_role_assignments!inner (
          role_id,
          system_roles!inner (
            code,
            name
          )
        ),
        user_division_access (
          division_id,
          access_level,
          divisions!inner (
            code,
            name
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      roles: (user.user_role_assignments || []).map((ra: any) => ({
        code: ra.system_roles.code,
        name: ra.system_roles.name,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      division_access: (user.user_division_access || []).map((da: any) => ({
        division_id: da.division_id,
        division_name: da.divisions.name,
        access_level: da.access_level,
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
    console.error('Division access users API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}