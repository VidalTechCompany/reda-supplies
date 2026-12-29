import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/rbac/auth';

export async function GET(request: Request) {
  try {
    await requireSuperAdmin();
    const supabase = await createServerSupabaseClient();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const role = searchParams.get('role') || '';
    const branch = searchParams.get('branch') || '';

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    // Build query
    let query = supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        phone,
        employee_number,
        department,
        position,
        account_status,
        primary_branch_id,
        last_login_at,
        created_at,
        branches!primary_branch_id (
          branch_name
        ),
        user_role_assignments!inner (
          role_id,
          system_roles!inner (
            code,
            name
          )
        )
      `, { count: 'exact' })
      .range(from, to)
      .order('created_at', { ascending: false });

    // Apply filters
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,employee_number.ilike.%${search}%`);
    }
    if (status) {
      query = query.eq('account_status', status);
    }
    if (branch) {
      query = query.eq('primary_branch_id', branch);
    }
    if (role) {
      query = query.eq('user_role_assignments.system_roles.code', role);
    }

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform data
    const users = (data || []).map((profile) => ({
      id: profile.id,
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      employee_number: profile.employee_number,
      department: profile.department,
      position: profile.position,
      account_status: profile.account_status,
      primary_branch_id: profile.primary_branch_id,
      primary_branch_name: profile.branches?.[0]?.branch_name,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      roles: (profile.user_role_assignments || []).map((ra: any) => ({
        code: ra.system_roles.code,
        name: ra.system_roles.name,
      })),
      last_login_at: profile.last_login_at,
      created_at: profile.created_at,
    }));

    return NextResponse.json({
      users,
      totalPages: Math.ceil((count || 0) / pageSize),
      totalCount: count,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Users API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}