-- ============================================================
-- REDA SUPPLIES — RBAC Core Schema
-- Roles, Permissions, Branches, Divisions, User Assignments
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- system roles ----------
create table if not exists public.system_roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  role_type text not null default 'custom' check (role_type in ('system', 'custom')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Insert system roles (protected from deletion)
insert into public.system_roles (code, name, description, role_type, sort_order) values
  ('SUPER_ADMIN', 'Super Administrator', 'Complete platform-wide technical and administrative oversight', 'system', 1),
  ('DIRECTOR', 'Director', 'Executive business authority with company-wide visibility', 'system', 2),
  ('ADMIN', 'Administrator', 'Delegated operational administrator for daily management', 'system', 3),
  ('MANAGER', 'Manager', 'Departmental manager with branch/division scoped access', 'system', 4),
  ('DIGITAL_MARKETER', 'Digital Marketer', 'Content and marketing operations', 'system', 5),
  ('CAMERAMAN', 'Cameraman / Media Officer', 'Media capture and management', 'system', 6),
  ('SALES_REP', 'Sales Representative', 'Customer-facing sales operations', 'system', 7),
  ('CUSTOMER_CARE', 'Customer Care', 'Customer support and complaint handling', 'system', 8),
  ('FINANCE_OFFICER', 'Finance Officer', 'Payment verification and financial operations', 'system', 9),
  ('CUSTOMER', 'Customer', 'Customer portal access', 'system', 10)
on conflict (code) do nothing;

-- ---------- permissions ----------
create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  module text not null,
  action text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Permission modules and actions
insert into public.permissions (code, name, description, module, action, is_system) values
-- Dashboard
('dashboard.view', 'View Dashboard', 'Access to dashboard overview', 'Dashboard', 'VIEW', true),
('dashboard.view_all', 'View All Dashboards', 'Access to all branch/department dashboards', 'Dashboard', 'VIEW_ALL', true),

-- Branch Management
('branches.view', 'View Branches', 'View branch list and details', 'Branch Management', 'VIEW', true),
('branches.create', 'Create Branches', 'Create new branches', 'Branch Management', 'CREATE', true),
('branches.update', 'Update Branches', 'Edit branch information', 'Branch Management', 'UPDATE', true),
('branches.delete', 'Delete Branches', 'Delete branches (soft delete only)', 'Branch Management', 'DELETE', true),
('branches.assign_users', 'Assign Users to Branches', 'Assign employees to branches', 'Branch Management', 'ASSIGN', true),
('branches.manage', 'Manage Branches', 'Full branch management', 'Branch Management', 'MANAGE', true),

-- Product Management
('products.view', 'View Products', 'View product catalogue', 'Product Management', 'VIEW', true),
('products.create', 'Create Products', 'Create new products', 'Product Management', 'CREATE', true),
('products.update', 'Update Products', 'Edit product information', 'Product Management', 'UPDATE', true),
('products.delete', 'Delete Products', 'Archive/delete products', 'Product Management', 'DELETE', true),
('products.publish', 'Publish Products', 'Publish/unpublish products', 'Product Management', 'PUBLISH', true),
('products.manage_availability', 'Manage Availability', 'Update stock and availability', 'Product Management', 'MANAGE', true),
('products.manage_categories', 'Manage Categories', 'Create/edit product categories', 'Product Management', 'MANAGE', true),

-- Item Master
('items.view', 'View Items', 'View item master records', 'Item Master', 'VIEW', true),
('items.create', 'Create Items', 'Create new item master records', 'Item Master', 'CREATE', true),
('items.update', 'Update Items', 'Edit item master records', 'Item Master', 'UPDATE', true),
('items.delete', 'Delete Items', 'Archive item master records', 'Item Master', 'DELETE', true),
('items.publish', 'Publish Items', 'Publish/unpublish items', 'Item Master', 'PUBLISH', true),
('items.import', 'Import Items', 'Bulk import items', 'Item Master', 'IMPORT', true),
('items.export', 'Export Items', 'Export item data', 'Item Master', 'EXPORT', true),

-- UOM Master
('uoms.view', 'View UOMs', 'View units of measure', 'UOM Master', 'VIEW', true),
('uoms.create', 'Create UOMs', 'Create new UOMs', 'UOM Master', 'CREATE', true),
('uoms.update', 'Update UOMs', 'Edit UOMs', 'UOM Master', 'UPDATE', true),
('uoms.delete', 'Delete UOMs', 'Delete UOMs', 'UOM Master', 'DELETE', true),

-- Price Master
('prices.view', 'View Prices', 'View selling prices', 'Price Master', 'VIEW', true),
('prices.view_cost', 'View Cost Prices', 'View purchasing/average costs', 'Price Master', 'VIEW_COST', true),
('prices.create', 'Create Prices', 'Create new price records', 'Price Master', 'CREATE', true),
('prices.update', 'Update Prices', 'Edit price records', 'Price Master', 'UPDATE', true),
('prices.propose', 'Propose Price Changes', 'Submit price change proposals', 'Price Master', 'PROPOSE', true),
('prices.approve', 'Approve Price Changes', 'Approve price change proposals', 'Price Master', 'APPROVE', true),
('prices.manage_lists', 'Manage Price Lists', 'Create/edit price lists', 'Price Master', 'MANAGE', true),

-- Inventory
('inventory.view', 'View Inventory', 'View stock levels', 'Inventory', 'VIEW', true),
('inventory.adjust', 'Adjust Inventory', 'Make stock adjustments', 'Inventory', 'UPDATE', true),
('inventory.transfer', 'Transfer Inventory', 'Transfer stock between branches', 'Inventory', 'ASSIGN', true),
('inventory.manage', 'Manage Inventory', 'Full inventory management', 'Inventory', 'MANAGE', true),

-- Tree Nursery
('tree_nursery.view', 'View Tree Nursery', 'View Tree Nursery products', 'Tree Nursery', 'VIEW', true),
('tree_nursery.manage', 'Manage Tree Nursery', 'Manage Tree Nursery products', 'Tree Nursery', 'MANAGE', true),

-- Seedlings
('seedlings.view', 'View Seedlings', 'View Seedlings products', 'Seedlings', 'VIEW', true),
('seedlings.manage', 'Manage Seedlings', 'Manage Seedlings products', 'Seedlings', 'MANAGE', true),

-- Farm Inputs
('farm_inputs.view', 'View Farm Inputs', 'View Farm Inputs products', 'Farm Inputs', 'VIEW', true),
('farm_inputs.manage', 'Manage Farm Inputs', 'Manage Farm Inputs products', 'Farm Inputs', 'MANAGE', true),

-- Suppliers
('suppliers.view', 'View Suppliers', 'View supplier records', 'Suppliers', 'VIEW', true),
('suppliers.create', 'Create Suppliers', 'Create new suppliers', 'Suppliers', 'CREATE', true),
('suppliers.update', 'Update Suppliers', 'Edit supplier records', 'Suppliers', 'UPDATE', true),
('suppliers.delete', 'Delete Suppliers', 'Archive suppliers', 'Suppliers', 'DELETE', true),
('suppliers.manage', 'Manage Suppliers', 'Full supplier management', 'Suppliers', 'MANAGE', true),

-- Customers
('customers.view', 'View Customers', 'View customer records', 'Customers', 'VIEW', true),
('customers.create', 'Create Customers', 'Register new customers', 'Customers', 'CREATE', true),
('customers.update', 'Update Customers', 'Edit customer records', 'Customers', 'UPDATE', true),
('customers.delete', 'Delete Customers', 'Archive customers', 'Customers', 'DELETE', true),
('customers.assign', 'Assign Customers', 'Assign customers to sales reps', 'Customers', 'ASSIGN', true),
('customers.manage', 'Manage Customers', 'Full customer management', 'Customers', 'MANAGE', true),

-- Quotations
('quotations.view', 'View Quotations', 'View quotations', 'Quotations', 'VIEW', true),
('quotations.create', 'Create Quotations', 'Create new quotations', 'Quotations', 'CREATE', true),
('quotations.update', 'Update Quotations', 'Edit quotations', 'Quotations', 'UPDATE', true),
('quotations.delete', 'Delete Quotations', 'Archive quotations', 'Quotations', 'DELETE', true),
('quotations.approve', 'Approve Quotations', 'Approve quotations', 'Quotations', 'APPROVE', true),
('quotations.send', 'Send Quotations', 'Send quotations to customers', 'Quotations', 'MANAGE', true),
('quotations.manage', 'Manage Quotations', 'Full quotation management', 'Quotations', 'MANAGE', true),

-- Orders
('orders.view', 'View Orders', 'View customer orders', 'Orders', 'VIEW', true),
('orders.create', 'Create Orders', 'Create new orders', 'Orders', 'CREATE', true),
('orders.update', 'Update Orders', 'Edit orders', 'Orders', 'UPDATE', true),
('orders.approve', 'Approve Orders', 'Approve orders', 'Orders', 'APPROVE', true),
('orders.manage', 'Manage Orders', 'Full order management', 'Orders', 'MANAGE', true),

-- Invoices
('invoices.view', 'View Invoices', 'View invoices', 'Invoices', 'VIEW', true),
('invoices.create', 'Create Invoices', 'Generate invoices', 'Invoices', 'CREATE', true),
('invoices.update', 'Update Invoices', 'Edit invoices', 'Invoices', 'UPDATE', true),
('invoices.manage', 'Manage Invoices', 'Full invoice management', 'Invoices', 'MANAGE', true),

-- Payments
('payments.view', 'View Payments', 'View payment records', 'Payments', 'VIEW', true),
('payments.verify', 'Verify Payments', 'Verify M-Pesa payments', 'Payments', 'APPROVE', true),
('payments.allocate', 'Allocate Payments', 'Allocate payments to invoices', 'Payments', 'ASSIGN', true),
('payments.reconcile', 'Reconcile Payments', 'Reconcile customer balances', 'Payments', 'MANAGE', true),
('payments.refund', 'Process Refunds', 'Process customer refunds', 'Payments', 'APPROVE', true),
('payments.manage', 'Manage Payments', 'Full payment management', 'Payments', 'MANAGE', true),

-- M-Pesa
('mpesa.view', 'View M-Pesa', 'View M-Pesa transactions', 'M-Pesa', 'VIEW', true),
('mpesa.reconcile', 'Reconcile M-Pesa', 'Reconcile M-Pesa statements', 'M-Pesa', 'MANAGE', true),
('mpesa.configure', 'Configure M-Pesa', 'Configure PayBill settings', 'M-Pesa', 'CONFIGURE', true),

-- Customer Care
('support_tickets.view', 'View Support Tickets', 'View support tickets', 'Customer Care', 'VIEW', true),
('support_tickets.create', 'Create Support Tickets', 'Create support tickets', 'Customer Care', 'CREATE', true),
('support_tickets.update', 'Update Support Tickets', 'Update ticket status', 'Customer Care', 'UPDATE', true),
('support_tickets.assign', 'Assign Tickets', 'Assign tickets to staff', 'Customer Care', 'ASSIGN', true),
('support_tickets.escalate', 'Escalate Tickets', 'Escalate unresolved tickets', 'Customer Care', 'MANAGE', true),
('support_tickets.manage', 'Manage Support', 'Full support management', 'Customer Care', 'MANAGE', true),

-- Complaints
('complaints.view', 'View Complaints', 'View customer complaints', 'Complaints', 'VIEW', true),
('complaints.create', 'Create Complaints', 'Log complaints', 'Complaints', 'CREATE', true),
('complaints.update', 'Update Complaints', 'Update complaint status', 'Complaints', 'UPDATE', true),
('complaints.escalate', 'Escalate Complaints', 'Escalate complaints', 'Complaints', 'MANAGE', true),
('complaints.manage', 'Manage Complaints', 'Full complaint management', 'Complaints', 'MANAGE', true),

-- Feedback
('feedback.view', 'View Feedback', 'View customer feedback', 'Feedback', 'VIEW', true),
('feedback.manage', 'Manage Feedback', 'Manage feedback responses', 'Feedback', 'MANAGE', true),

-- News
('news.view', 'View News', 'View news articles', 'News', 'VIEW', true),
('news.create', 'Create News', 'Create news drafts', 'News', 'CREATE', true),
('news.update', 'Update News', 'Edit news articles', 'News', 'UPDATE', true),
('news.publish', 'Publish News', 'Publish/unpublish news', 'News', 'PUBLISH', true),
('news.delete', 'Delete News', 'Archive news', 'News', 'DELETE', true),
('news.manage', 'Manage News', 'Full news management', 'News', 'MANAGE', true),

-- Homepage Content
('homepage.view', 'View Homepage', 'View homepage content', 'Homepage Content', 'VIEW', true),
('homepage.edit', 'Edit Homepage', 'Edit homepage sections', 'Homepage Content', 'UPDATE', true),
('homepage.publish', 'Publish Homepage', 'Publish homepage changes', 'Homepage Content', 'PUBLISH', true),
('homepage.manage', 'Manage Homepage', 'Full homepage management', 'Homepage Content', 'MANAGE', true),

-- Media Library
('media.view', 'View Media', 'View media library', 'Media Library', 'VIEW', true),
('media.upload', 'Upload Media', 'Upload images/videos', 'Media Library', 'CREATE', true),
('media.update', 'Update Media', 'Edit media metadata', 'Media Library', 'UPDATE', true),
('media.delete', 'Delete Media', 'Delete media files', 'Media Library', 'DELETE', true),
('media.organize', 'Organize Media', 'Create albums/folders', 'Media Library', 'MANAGE', true),
('media.manage', 'Manage Media', 'Full media management', 'Media Library', 'MANAGE', true),

-- Gallery
('gallery.view', 'View Gallery', 'View gallery', 'Gallery', 'VIEW', true),
('gallery.upload', 'Upload to Gallery', 'Add images to gallery', 'Gallery', 'CREATE', true),
('gallery.update', 'Update Gallery', 'Edit gallery items', 'Gallery', 'UPDATE', true),
('gallery.delete', 'Delete Gallery', 'Remove gallery items', 'Gallery', 'DELETE', true),
('gallery.manage', 'Manage Gallery', 'Full gallery management', 'Gallery', 'MANAGE', true),

-- Reports
('reports.view', 'View Reports', 'View business reports', 'Reports', 'VIEW', true),
('reports.export', 'Export Reports', 'Export report data', 'Reports', 'EXPORT', true),
('reports.manage', 'Manage Reports', 'Create/customize reports', 'Reports', 'MANAGE', true),
('reports.financial', 'View Financial Reports', 'Access financial reports', 'Reports', 'VIEW', true),

-- User Management
('users.view', 'View Users', 'View user accounts', 'User Management', 'VIEW', true),
('users.invite', 'Invite Users', 'Send staff invitations', 'User Management', 'CREATE', true),
('users.update', 'Update Users', 'Edit user profiles', 'User Management', 'UPDATE', true),
('users.suspend', 'Suspend Users', 'Suspend/activate accounts', 'User Management', 'UPDATE', true),
('users.assign_role', 'Assign Roles', 'Assign system roles to users', 'User Management', 'ASSIGN', true),
('users.assign_permissions', 'Assign Permissions', 'Grant individual permissions', 'User Management', 'ASSIGN', true),
('users.assign_branches', 'Assign Branches', 'Assign users to branches', 'User Management', 'ASSIGN', true),
('users.assign_divisions', 'Assign Divisions', 'Assign users to divisions', 'User Management', 'ASSIGN', true),
('users.revoke_sessions', 'Revoke Sessions', 'Revoke active sessions', 'User Management', 'MANAGE', true),
('users.manage', 'Manage Users', 'Full user management', 'User Management', 'MANAGE', true),

-- Role Management
('roles.view', 'View Roles', 'View roles and permissions', 'Role Management', 'VIEW', true),
('roles.create', 'Create Roles', 'Create custom roles', 'Role Management', 'CREATE', true),
('roles.update', 'Update Roles', 'Edit custom roles', 'Role Management', 'UPDATE', true),
('roles.delete', 'Delete Roles', 'Deactivate custom roles', 'Role Management', 'DELETE', true),
('roles.assign_permissions', 'Assign Role Permissions', 'Grant permissions to roles', 'Role Management', 'ASSIGN', true),
('roles.manage', 'Manage Roles', 'Full role management', 'Role Management', 'MANAGE', true),

-- System Settings
('settings.view', 'View Settings', 'View system settings', 'System Settings', 'VIEW', true),
('settings.update', 'Update Settings', 'Modify system settings', 'System Settings', 'UPDATE', true),
('settings.security', 'Security Settings', 'Configure security policies', 'System Settings', 'CONFIGURE', true),
('settings.integrations', 'Integration Settings', 'Manage third-party integrations', 'System Settings', 'CONFIGURE', true),
('settings.pwa', 'PWA Settings', 'Configure PWA', 'System Settings', 'CONFIGURE', true),
('settings.manage', 'Manage Settings', 'Full settings management', 'System Settings', 'MANAGE', true),

-- Audit Logs
('audit_logs.view', 'View Audit Logs', 'View audit trail', 'Audit Logs', 'VIEW', true),
('audit_logs.export', 'Export Audit Logs', 'Export audit data', 'Audit Logs', 'EXPORT', true),

-- Approvals
('approvals.view', 'View Approvals', 'View approval requests', 'Approvals', 'VIEW', true),
('approvals.create', 'Create Approvals', 'Submit approval requests', 'Approvals', 'CREATE', true),
('approvals.approve', 'Approve Requests', 'Approve/reject requests', 'Approvals', 'APPROVE', true),
('approvals.manage', 'Manage Approvals', 'Full approval management', 'Approvals', 'MANAGE', true),

-- Access Reviews
('access_reviews.view', 'View Access Reviews', 'View access review batches', 'Access Reviews', 'VIEW', true),
('access_reviews.create', 'Create Access Reviews', 'Initiate access reviews', 'Access Reviews', 'CREATE', true),
('access_reviews.complete', 'Complete Reviews', 'Confirm/revoke access', 'Access Reviews', 'APPROVE', true),
('access_reviews.manage', 'Manage Access Reviews', 'Full access review management', 'Access Reviews', 'MANAGE', true)

on conflict (code) do nothing;

-- ---------- role_permissions ----------
create table if not exists public.role_permissions (
  role_id uuid not null references public.system_roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

-- ---------- branches ----------
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  branch_code text not null unique,
  branch_name text not null,
  branch_type text not null check (branch_type in ('HEAD_OFFICE', 'TREE_NURSERY', 'SEEDLINGS', 'SALES_BRANCH', 'WAREHOUSE', 'DISTRIBUTION_POINT', 'OTHER')),
  description text,
  physical_address text,
  county text,
  town text,
  telephone text,
  email text,
  manager_id uuid references public.profiles(id) on delete set null,
  is_head_office boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Insert default head office
insert into public.branches (branch_code, branch_name, branch_type, description, is_head_office, is_active)
values ('HQ001', 'Head Office', 'HEAD_OFFICE', 'Reda Supplies Headquarters', true, true)
on conflict (branch_code) do nothing;

-- ---------- branch_divisions ----------
create table if not exists public.branch_divisions (
  branch_id uuid not null references public.branches(id) on delete cascade,
  division_id text not null references public.divisions(code) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (branch_id, division_id)
);

-- ---------- user_branch_access ----------
create table if not exists public.user_branch_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete cascade,
  access_level text not null default 'standard' check (access_level in ('standard', 'manager', 'admin')),
  is_primary boolean not null default false,
  granted_by uuid references public.profiles(id) on delete set null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, branch_id)
);

-- ---------- user_division_access ----------
create table if not exists public.user_division_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  division_id text not null references public.divisions(code) on delete cascade,
  access_level text not null default 'standard' check (access_level in ('standard', 'manager', 'admin')),
  granted_by uuid references public.profiles(id) on delete set null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, division_id)
);

-- ---------- user_role_assignments ----------
create table if not exists public.user_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.system_roles(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, role_id)
);

-- ---------- user_permission_overrides ----------
create table if not exists public.user_permission_overrides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  effect text not null check (effect in ('ALLOW', 'DENY')),
  branch_id uuid references public.branches(id) on delete cascade,
  division_id text references public.divisions(code) on delete cascade,
  reason text not null,
  granted_by uuid references public.profiles(id) on delete set null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- customer_assignments ----------
create table if not exists public.customer_assignments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  sales_rep_id uuid not null references public.profiles(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (customer_id, sales_rep_id)
);

-- ---------- approval_requests ----------
create table if not exists public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  request_type text not null,
  requested_action text not null,
  requesting_user_id uuid not null references public.profiles(id) on delete cascade,
  affected_user_id uuid references public.profiles(id) on delete set null,
  affected_resource_type text,
  affected_resource_id text,
  previous_config jsonb,
  proposed_config jsonb,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'expired', 'cancelled')),
  required_approvals integer not null default 1,
  received_approvals integer not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- approval_actions ----------
create table if not exists public.approval_actions (
  id uuid primary key default gen_random_uuid(),
  approval_request_id uuid not null references public.approval_requests(id) on delete cascade,
  approver_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approve', 'reject')),
  comment text,
  created_at timestamptz not null default now()
);

-- ---------- access_review_batches ----------
create table if not exists public.access_review_batches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'cancelled')),
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  scope_filter jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- access_review_items ----------
create table if not exists public.access_review_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.access_review_batches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_assignments jsonb not null default '[]'::jsonb,
  branch_assignments jsonb not null default '[]'::jsonb,
  division_assignments jsonb not null default '[]'::jsonb,
  permission_overrides jsonb not null default '[]'::jsonb,
  recommendation text check (recommendation in ('confirm', 'revoke', 'modify')),
  reviewer_comment text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'system_roles', 'permissions', 'branches', 'user_branch_access',
    'user_division_access', 'user_role_assignments', 'user_permission_overrides',
    'approval_requests', 'access_review_batches'
  ]
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;

-- ============================================================
-- Authorization Functions (SECURITY DEFINER)
-- ============================================================

-- Get user's active roles
create or replace function public.get_user_roles(p_user_id uuid)
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select role_id from public.user_role_assignments
  where user_id = p_user_id
    and is_active
    and (expires_at is null or expires_at > now())
    and starts_at <= now()
$$;

-- Get user's active branch access
create or replace function public.get_user_branches(p_user_id uuid)
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select branch_id from public.user_branch_access
  where user_id = p_user_id
    and is_active
    and (expires_at is null or expires_at > now())
    and starts_at <= now()
$$;

-- Get user's active division access
create or replace function public.get_user_divisions(p_user_id uuid)
returns setof text
language sql
stable
security definer
set search_path = public
as $$
  select division_id from public.user_division_access
  where user_id = p_user_id
    and is_active
    and (expires_at is null or expires_at > now())
    and starts_at <= now()
$$;

-- Check if user has a specific permission (via role or override)
create or replace function public.user_has_permission(p_user_id uuid, p_permission_code text, p_branch_id uuid default null, p_division_id text default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role_perm boolean;
  v_override_allow boolean;
  v_override_deny boolean;
  v_super_admin boolean;
begin
  -- Check if user is active
  if not exists (
    select 1 from public.profiles
    where id = p_user_id
  ) then
    return false;
  end if;

  -- Check for SUPER_ADMIN role (bypasses most checks)
  select exists (
    select 1 from public.user_role_assignments ura
    join public.system_roles sr on sr.id = ura.role_id
    where ura.user_id = p_user_id
      and ura.is_active
      and sr.code = 'SUPER_ADMIN'
      and (ura.expires_at is null or ura.expires_at > now())
      and ura.starts_at <= now()
  ) into v_super_admin;

  if v_super_admin then
    return true;
  end if;

  -- Check role-based permissions
  select exists (
    select 1 from public.user_role_assignments ura
    join public.role_permissions rp on rp.role_id = ura.role_id
    join public.permissions p on p.id = rp.permission_id
    where ura.user_id = p_user_id
      and ura.is_active
      and (ura.expires_at is null or ura.expires_at > now())
      and ura.starts_at <= now()
      and p.code = p_permission_code
  ) into v_role_perm;

  if not v_role_perm then
    return false;
  end if;

  -- Check user-specific permission overrides (DENY takes precedence)
  select exists (
    select 1 from public.user_permission_overrides upo
    join public.permissions p on p.id = upo.permission_id
    where upo.user_id = p_user_id
      and upo.is_active
      and p.code = p_permission_code
      and upo.effect = 'DENY'
      and (upo.expires_at is null or upo.expires_at > now())
      and upo.starts_at <= now()
      and (upo.branch_id is null or upo.branch_id = p_branch_id)
      and (upo.division_id is null or upo.division_id = p_division_id)
  ) into v_override_deny;

  if v_override_deny then
    return false;
  end if;

  -- Check for explicit ALLOW override
  select exists (
    select 1 from public.user_permission_overrides upo
    join public.permissions p on p.id = upo.permission_id
    where upo.user_id = p_user_id
      and upo.is_active
      and p.code = p_permission_code
      and upo.effect = 'ALLOW'
      and (upo.expires_at is null or upo.expires_at > now())
      and upo.starts_at <= now()
      and (upo.branch_id is null or upo.branch_id = p_branch_id)
      and (upo.division_id is null or upo.division_id = p_division_id)
  ) into v_override_allow;

  -- If there's an explicit ALLOW override, it's granted
  -- Otherwise, rely on role permission (which we already confirmed)
  return true;
end;
$$;

-- Check if user has access to a branch
create or replace function public.user_has_branch_access(p_user_id uuid, p_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_branch_access
    where user_id = p_user_id
      and branch_id = p_branch_id
      and is_active
      and (expires_at is null or expires_at > now())
      and starts_at <= now()
  )
$$;

-- Check if user has access to a division
create or replace function public.user_has_division_access(p_user_id uuid, p_division_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_division_access
    where user_id = p_user_id
      and division_id = p_division_id
      and is_active
      and (expires_at is null or expires_at > now())
      and starts_at <= now()
  )
$$;

-- Check if user can access a resource (combines permission + branch + division)
create or replace function public.user_can_access(
  p_user_id uuid,
  p_permission_code text,
  p_branch_id uuid default null,
  p_division_id text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_perm boolean;
  v_has_branch boolean := true;
  v_has_division boolean := true;
begin
  -- Check permission
  v_has_perm := public.user_has_permission(p_user_id, p_permission_code, p_branch_id, p_division_id);
  if not v_has_perm then
    return false;
  end if;

  -- Check branch access if specified
  if p_branch_id is not null then
    v_has_branch := public.user_has_branch_access(p_user_id, p_branch_id);
    if not v_has_branch then
      return false;
    end if;
  end if;

  -- Check division access if specified
  if p_division_id is not null then
    v_has_division := public.user_has_division_access(p_user_id, p_division_id);
    if not v_has_division then
      return false;
    end if;
  end if;

  return true;
end;
$$;

-- Get user's primary branch
create or replace function public.get_user_primary_branch(p_user_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select branch_id from public.user_branch_access
  where user_id = p_user_id
    and is_primary
    and is_active
    and (expires_at is null or expires_at > now())
    and starts_at <= now()
  limit 1
$$;

-- Check if user is SUPER_ADMIN
create or replace function public.is_super_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_role_assignments ura
    join public.system_roles sr on sr.id = ura.role_id
    where ura.user_id = p_user_id
      and ura.is_active
      and sr.code = 'SUPER_ADMIN'
      and (ura.expires_at is null or ura.expires_at > now())
      and ura.starts_at <= now()
  )
$$;

-- Check if user is DIRECTOR
create or replace function public.is_director(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_role_assignments ura
    join public.system_roles sr on sr.id = ura.role_id
    where ura.user_id = p_user_id
      and ura.is_active
      and sr.code = 'DIRECTOR'
      and (ura.expires_at is null or ura.expires_at > now())
      and ura.starts_at <= now()
  )
$$;

-- Check if user has ADMIN role (delegated admin)
create or replace function public.is_delegated_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_role_assignments ura
    join public.system_roles sr on sr.id = ura.role_id
    where ura.user_id = p_user_id
      and ura.is_active
      and sr.code = 'ADMIN'
      and (ura.expires_at is null or ura.expires_at > now())
      and ura.starts_at <= now()
  )
$$;

-- Get all permissions for a user (for UI)
create or replace function public.get_user_permissions(p_user_id uuid)
returns table (permission_code text, permission_name text, module text, action text, source text)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  -- Role-based permissions
  select distinct
    p.code,
    p.name,
    p.module,
    p.action,
    'role'::text as source
  from public.user_role_assignments ura
  join public.role_permissions rp on rp.role_id = ura.role_id
  join public.permissions p on p.id = rp.permission_id
  where ura.user_id = p_user_id
    and ura.is_active
    and (ura.expires_at is null or ura.expires_at > now())
    and ura.starts_at <= now()
  union
  -- User-specific ALLOW overrides
  select
    p.code,
    p.name,
    p.module,
    p.action,
    'override_allow'::text as source
  from public.user_permission_overrides upo
  join public.permissions p on p.id = upo.permission_id
  where upo.user_id = p_user_id
    and upo.is_active
    and upo.effect = 'ALLOW'
    and (upo.expires_at is null or upo.expires_at > now())
    and upo.starts_at <= now()
  union
  -- User-specific DENY overrides (marked as deny)
  select
    p.code,
    p.name,
    p.module,
    p.action,
    'override_deny'::text as source
  from public.user_permission_overrides upo
  join public.permissions p on p.id = upo.permission_id
  where upo.user_id = p_user_id
    and upo.is_active
    and upo.effect = 'DENY'
    and (upo.expires_at is null or upo.expires_at > now())
    and upo.starts_at <= now();
end;
$$;