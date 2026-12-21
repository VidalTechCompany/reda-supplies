-- ============================================================
-- REDA SUPPLIES — RBAC Row Level Security
-- ============================================================

-- Enable RLS on new tables
alter table public.system_roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.branches enable row level security;
alter table public.branch_divisions enable row level security;
alter table public.user_branch_access enable row level security;
alter table public.user_division_access enable row level security;
alter table public.user_role_assignments enable row level security;
alter table public.user_permission_overrides enable row level security;
alter table public.customer_assignments enable row level security;
alter table public.approval_requests enable row level security;
alter table public.approval_actions enable row level security;
alter table public.access_review_batches enable row level security;
alter table public.access_review_items enable row level security;

-- ============================================================
-- Helper functions for RLS (SECURITY DEFINER)
-- ============================================================

-- Check if current user is SUPER_ADMIN
create or replace function public.current_user_is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_super_admin(auth.uid())
$$;

-- Check if current user is DIRECTOR
create or replace function public.current_user_is_director()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_director(auth.uid())
$$;

-- Check if current user is DELEGATED ADMIN
create or replace function public.current_user_is_delegated_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_delegated_admin(auth.uid())
$$;

-- Check if current user has a specific permission
create or replace function public.current_user_has_permission(p_permission_code text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.user_has_permission(auth.uid(), p_permission_code)
$$;

-- Check if current user has branch access
create or replace function public.current_user_has_branch_access(p_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.user_has_branch_access(auth.uid(), p_branch_id)
$$;

-- Check if current user has division access
create or replace function public.current_user_has_division_access(p_division_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.user_has_division_access(auth.uid(), p_division_id)
$$;

-- Check if current user can manage users (SUPER_ADMIN or explicit permission)
create or replace function public.current_user_can_manage_users()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_is_super_admin() 
     or public.current_user_has_permission('users.manage')
$$;

-- Check if current user can manage roles
create or replace function public.current_user_can_manage_roles()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_is_super_admin() 
     or public.current_user_has_permission('roles.manage')
$$;

-- Check if current user can manage branches
create or replace function public.current_user_can_manage_branches()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_is_super_admin() 
     or public.current_user_has_permission('branches.manage')
$$;

-- Check if current user can manage permissions
create or replace function public.current_user_can_manage_permissions()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_is_super_admin() 
     or public.current_user_has_permission('roles.assign_permissions')
$$;

-- ============================================================
-- SYSTEM_ROLES policies
-- ============================================================
-- Anyone authenticated can view roles
drop policy if exists "roles_authenticated_read" on public.system_roles;
create policy "roles_authenticated_read" on public.system_roles
  for select to authenticated using (true);

-- Only SUPER_ADMIN can manage roles
drop policy if exists "roles_super_admin_write" on public.system_roles;
create policy "roles_super_admin_write" on public.system_roles
  for all using (public.current_user_is_super_admin()) 
  with check (public.current_user_is_super_admin());

-- ============================================================
-- PERMISSIONS policies
-- ============================================================
-- Authenticated users can view permissions
drop policy if exists "permissions_authenticated_read" on public.permissions;
create policy "permissions_authenticated_read" on public.permissions
  for select to authenticated using (true);

-- Only SUPER_ADMIN can manage permissions
drop policy if exists "permissions_super_admin_write" on public.permissions;
create policy "permissions_super_admin_write" on public.permissions
  for all using (public.current_user_is_super_admin()) 
  with check (public.current_user_is_super_admin());

-- ============================================================
-- ROLE_PERMISSIONS policies
-- ============================================================
-- Authenticated users can view role-permission mappings
drop policy if exists "role_perms_authenticated_read" on public.role_permissions;
create policy "role_perms_authenticated_read" on public.role_permissions
  for select to authenticated using (true);

-- Only SUPER_ADMIN can manage role-permission mappings
drop policy if exists "role_perms_super_admin_write" on public.role_permissions;
create policy "role_perms_super_admin_write" on public.role_permissions
  for all using (public.current_user_is_super_admin()) 
  with check (public.current_user_is_super_admin());

-- ============================================================
-- BRANCHES policies
-- ============================================================
-- Authenticated users can view active branches
drop policy if exists "branches_authenticated_read" on public.branches;
create policy "branches_authenticated_read" on public.branches
  for select to authenticated using (is_active);

-- SUPER_ADMIN and users with branches.manage can manage branches
drop policy if exists "branches_manage_write" on public.branches;
create policy "branches_manage_write" on public.branches
  for all using (public.current_user_can_manage_branches()) 
  with check (public.current_user_can_manage_branches());

-- ============================================================
-- BRANCH_DIVISIONS policies
-- ============================================================
-- Authenticated users can view branch-division mappings
drop policy if exists "branch_divs_authenticated_read" on public.branch_divisions;
create policy "branch_divs_authenticated_read" on public.branch_divisions
  for select to authenticated using (is_active);

-- SUPER_ADMIN and users with branches.manage can manage branch-division mappings
drop policy if exists "branch_divs_manage_write" on public.branch_divisions;
create policy "branch_divs_manage_write" on public.branch_divisions
  for all using (public.current_user_can_manage_branches()) 
  with check (public.current_user_can_manage_branches());

-- ============================================================
-- USER_BRANCH_ACCESS policies
-- ============================================================
-- Users can view their own branch access
drop policy if exists "user_branch_own_read" on public.user_branch_access;
create policy "user_branch_own_read" on public.user_branch_access
  for select using (user_id = auth.uid());

-- SUPER_ADMIN and users with users.assign_branches can view all
drop policy if exists "user_branch_manage_read" on public.user_branch_access;
create policy "user_branch_manage_read" on public.user_branch_access
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_branches')
    or public.current_user_has_permission('users.manage')
  );

-- SUPER_ADMIN and users with users.assign_branches can manage branch access
drop policy if exists "user_branch_manage_write" on public.user_branch_access;
create policy "user_branch_manage_write" on public.user_branch_access
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_branches')
    or public.current_user_has_permission('users.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_branches')
    or public.current_user_has_permission('users.manage')
  );

-- ============================================================
-- USER_DIVISION_ACCESS policies
-- ============================================================
-- Users can view their own division access
drop policy if exists "user_div_own_read" on public.user_division_access;
create policy "user_div_own_read" on public.user_division_access
  for select using (user_id = auth.uid());

-- SUPER_ADMIN and users with users.assign_divisions can view all
drop policy if exists "user_div_manage_read" on public.user_division_access;
create policy "user_div_manage_read" on public.user_division_access
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_divisions')
    or public.current_user_has_permission('users.manage')
  );

-- SUPER_ADMIN and users with users.assign_divisions can manage division access
drop policy if exists "user_div_manage_write" on public.user_division_access;
create policy "user_div_manage_write" on public.user_division_access
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_divisions')
    or public.current_user_has_permission('users.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_divisions')
    or public.current_user_has_permission('users.manage')
  );

-- ============================================================
-- USER_ROLE_ASSIGNMENTS policies
-- ============================================================
-- Users can view their own role assignments
drop policy if exists "user_role_own_read" on public.user_role_assignments;
create policy "user_role_own_read" on public.user_role_assignments
  for select using (user_id = auth.uid());

-- SUPER_ADMIN and users with users.assign_role can view all
drop policy if exists "user_role_manage_read" on public.user_role_assignments;
create policy "user_role_manage_read" on public.user_role_assignments
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_role')
    or public.current_user_has_permission('users.manage')
  );

-- SUPER_ADMIN and users with users.assign_role can manage role assignments
drop policy if exists "user_role_manage_write" on public.user_role_assignments;
create policy "user_role_manage_write" on public.user_role_assignments
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_role')
    or public.current_user_has_permission('users.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_role')
    or public.current_user_has_permission('users.manage')
  );

-- ============================================================
-- USER_PERMISSION_OVERRIDES policies
-- ============================================================
-- Users can view their own permission overrides
drop policy if exists "user_perm_override_own_read" on public.user_permission_overrides;
create policy "user_perm_override_own_read" on public.user_permission_overrides
  for select using (user_id = auth.uid());

-- SUPER_ADMIN and users with users.assign_permissions can view all
drop policy if exists "user_perm_override_manage_read" on public.user_permission_overrides;
create policy "user_perm_override_manage_read" on public.user_permission_overrides
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_permissions')
    or public.current_user_has_permission('users.manage')
  );

-- SUPER_ADMIN and users with users.assign_permissions can manage overrides
drop policy if exists "user_perm_override_manage_write" on public.user_permission_overrides;
create policy "user_perm_override_manage_write" on public.user_permission_overrides
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_permissions')
    or public.current_user_has_permission('users.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.assign_permissions')
    or public.current_user_has_permission('users.manage')
  );

-- ============================================================
-- CUSTOMER_ASSIGNMENTS policies
-- ============================================================
-- Sales reps can view their assigned customers
drop policy if exists "customer_assign_sales_rep_read" on public.customer_assignments;
create policy "customer_assign_sales_rep_read" on public.customer_assignments
  for select using (sales_rep_id = auth.uid());

-- SUPER_ADMIN and users with customers.assign can view all
drop policy if exists "customer_assign_manage_read" on public.customer_assignments;
create policy "customer_assign_manage_read" on public.customer_assignments
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('customers.assign')
    or public.current_user_has_permission('customers.manage')
  );

-- SUPER_ADMIN and users with customers.assign can manage assignments
drop policy if exists "customer_assign_manage_write" on public.customer_assignments;
create policy "customer_assign_manage_write" on public.customer_assignments
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('customers.assign')
    or public.current_user_has_permission('customers.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('customers.assign')
    or public.current_user_has_permission('customers.manage')
  );

-- ============================================================
-- APPROVAL_REQUESTS policies
-- ============================================================
-- Users can view their own requests
drop policy if exists "approval_own_read" on public.approval_requests;
create policy "approval_own_read" on public.approval_requests
  for select using (requesting_user_id = auth.uid());

-- Approvers (SUPER_ADMIN, DIRECTOR, users with approvals.approve) can view pending
drop policy if exists "approval_approver_read" on public.approval_requests;
create policy "approval_approver_read" on public.approval_requests
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_is_director()
    or public.current_user_has_permission('approvals.approve')
    or public.current_user_has_permission('approvals.manage')
  );

-- Users can create approval requests
drop policy if exists "approval_create" on public.approval_requests;
create policy "approval_create" on public.approval_requests
  for insert with check (requesting_user_id = auth.uid());

-- Approvers can update status
drop policy if exists "approval_approver_update" on public.approval_requests;
create policy "approval_approver_update" on public.approval_requests
  for update using (
    public.current_user_is_super_admin() 
    or public.current_user_is_director()
    or public.current_user_has_permission('approvals.approve')
    or public.current_user_has_permission('approvals.manage')
  );

-- ============================================================
-- APPROVAL_ACTIONS policies
-- ============================================================
-- Users can view actions on their requests
drop policy if exists "approval_actions_own_read" on public.approval_actions;
create policy "approval_actions_own_read" on public.approval_actions
  for select using (
    exists (
      select 1 from public.approval_requests ar
      where ar.id = approval_actions.approval_request_id
        and ar.requesting_user_id = auth.uid()
    )
  );

-- Approvers can view all actions
drop policy if exists "approval_actions_approver_read" on public.approval_actions;
create policy "approval_actions_approver_read" on public.approval_actions
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_is_director()
    or public.current_user_has_permission('approvals.approve')
    or public.current_user_has_permission('approvals.manage')
  );

-- Approvers can insert actions
drop policy if exists "approval_actions_approver_insert" on public.approval_actions;
create policy "approval_actions_approver_insert" on public.approval_actions
  for insert with check (
    public.current_user_is_super_admin() 
    or public.current_user_is_director()
    or public.current_user_has_permission('approvals.approve')
    or public.current_user_has_permission('approvals.manage')
  );

-- ============================================================
-- ACCESS_REVIEW_BATCHES policies
-- ============================================================
-- Reviewers can view their batches
drop policy if exists "access_review_own_read" on public.access_review_batches;
create policy "access_review_own_read" on public.access_review_batches
  for select using (reviewer_id = auth.uid());

-- SUPER_ADMIN can view all
drop policy if exists "access_review_super_admin_read" on public.access_review_batches;
create policy "access_review_super_admin_read" on public.access_review_batches
  for select using (public.current_user_is_super_admin());

-- SUPER_ADMIN and users with access_reviews.manage can manage
drop policy if exists "access_review_manage_write" on public.access_review_batches;
create policy "access_review_manage_write" on public.access_review_batches
  for all using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('access_reviews.manage')
  )
  with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('access_reviews.manage')
  );

-- ============================================================
-- ACCESS_REVIEW_ITEMS policies
-- ============================================================
-- Reviewers can view items in their batches
drop policy if exists "access_review_items_own_read" on public.access_review_items;
create policy "access_review_items_own_read" on public.access_review_items
  for select using (
    exists (
      select 1 from public.access_review_batches arb
      where arb.id = access_review_items.batch_id
        and arb.reviewer_id = auth.uid()
    )
  );

-- SUPER_ADMIN can view all
drop policy if exists "access_review_items_super_admin_read" on public.access_review_items;
create policy "access_review_items_super_admin_read" on public.access_review_items
  for select using (public.current_user_is_super_admin());

-- Reviewers can update their items
drop policy if exists "access_review_items_reviewer_update" on public.access_review_items;
create policy "access_review_items_reviewer_update" on public.access_review_items
  for update using (
    exists (
      select 1 from public.access_review_batches arb
      where arb.id = access_review_items.batch_id
        and arb.reviewer_id = auth.uid()
    )
  );

-- ============================================================
-- PROFILES updates for RBAC integration
-- ============================================================
-- Add columns to profiles table for RBAC
alter table public.profiles
  add column if not exists employee_number text unique,
  add column if not exists department text,
  add column if not exists position text,
  add column if not exists primary_branch_id uuid references public.branches(id) on delete set null,
  add column if not exists account_status text not null default 'active' check (account_status in ('active', 'suspended', 'deactivated', 'pending_invitation')),
  add column if not exists access_start_date timestamptz,
  add column if not exists access_expiry_date timestamptz,
  add column if not exists last_login_at timestamptz,
  add column if not exists invited_by uuid references public.profiles(id) on delete set null,
  add column if not exists invitation_sent_at timestamptz,
  add column if not exists invitation_accepted_at timestamptz;

-- Update profiles RLS for RBAC
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "profiles read for staff" on public.profiles;
create policy "profiles read for staff" on public.profiles
  for select using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.view')
    or public.current_user_has_permission('users.manage')
    or public.current_user_is_delegated_admin()
  );

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update using (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.update')
    or public.current_user_has_permission('users.manage')
    or public.current_user_is_delegated_admin()
  ) with check (
    public.current_user_is_super_admin() 
    or public.current_user_has_permission('users.update')
    or public.current_user_has_permission('users.manage')
    or public.current_user_is_delegated_admin()
  );

-- ============================================================
-- Indexes for performance
-- ============================================================
create index if not exists user_role_assignments_user_idx on public.user_role_assignments (user_id);
create index if not exists user_role_assignments_role_idx on public.user_role_assignments (role_id);
create index if not exists user_branch_access_user_idx on public.user_branch_access (user_id);
create index if not exists user_branch_access_branch_idx on public.user_branch_access (branch_id);
create index if not exists user_division_access_user_idx on public.user_division_access (user_id);
create index if not exists user_division_access_division_idx on public.user_division_access (division_id);
create index if not exists user_permission_overrides_user_idx on public.user_permission_overrides (user_id);
create index if not exists customer_assignments_customer_idx on public.customer_assignments (customer_id);
create index if not exists customer_assignments_sales_rep_idx on public.customer_assignments (sales_rep_id);
create index if not exists approval_requests_requester_idx on public.approval_requests (requesting_user_id);
create index if not exists approval_requests_status_idx on public.approval_requests (status);
create index if not exists approval_actions_request_idx on public.approval_actions (approval_request_id);
create index if not exists access_review_batches_reviewer_idx on public.access_review_batches (reviewer_id);
create index if not exists access_review_items_batch_idx on public.access_review_items (batch_id);
create index if not exists profiles_employee_number_idx on public.profiles (employee_number);
create index if not exists profiles_primary_branch_idx on public.profiles (primary_branch_id);
create index if not exists profiles_account_status_idx on public.profiles (account_status);