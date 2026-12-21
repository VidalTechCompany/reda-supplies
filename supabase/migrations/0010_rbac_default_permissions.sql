-- ============================================================
-- REDA SUPPLIES — Default Role-Permission Assignments
-- ============================================================

-- Helper: assign permissions to a role by code
create or replace function public.assign_permissions_to_role(p_role_code text, p_permission_codes text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role_id uuid;
  v_perm_id uuid;
  v_code text;
begin
  select id into v_role_id from public.system_roles where code = p_role_code;
  if v_role_id is null then
    raise exception 'Role % not found', p_role_code;
  end if;

  foreach v_code in array p_permission_codes
  loop
    select id into v_perm_id from public.permissions where code = v_code;
    if v_perm_id is not null then
      insert into public.role_permissions (role_id, permission_id)
      values (v_role_id, v_perm_id)
      on conflict (role_id, permission_id) do nothing;
    end if;
  end loop;
end;
$$;

-- ============================================================
-- SUPER_ADMIN: All permissions
-- ============================================================
insert into public.role_permissions (role_id, permission_id)
select sr.id, p.id
from public.system_roles sr
cross join public.permissions p
where sr.code = 'SUPER_ADMIN'
on conflict (role_id, permission_id) do nothing;

-- ============================================================
-- DIRECTOR: Executive oversight permissions
-- ============================================================
select public.assign_permissions_to_role('DIRECTOR', array[
  -- Dashboard
  'dashboard.view',
  'dashboard.view_all',
  -- Branch Management (view only)
  'branches.view',
  -- Product Management (view)
  'products.view',
  -- Item Master (view)
  'items.view',
  -- UOM Master (view)
  'uoms.view',
  -- Price Master (view + approve)
  'prices.view',
  'prices.view_cost',
  'prices.approve',
  -- Inventory (view)
  'inventory.view',
  -- Tree Nursery (view)
  'tree_nursery.view',
  -- Seedlings (view)
  'seedlings.view',
  -- Farm Inputs (view)
  'farm_inputs.view',
  -- Suppliers (view)
  'suppliers.view',
  -- Customers (view)
  'customers.view',
  -- Quotations (view + approve)
  'quotations.view',
  'quotations.approve',
  -- Orders (view)
  'orders.view',
  -- Invoices (view)
  'invoices.view',
  -- Payments (view + approve refunds)
  'payments.view',
  'payments.refund',
  -- M-Pesa (view + reconcile)
  'mpesa.view',
  'mpesa.reconcile',
  -- Customer Care (view)
  'support_tickets.view',
  'complaints.view',
  'feedback.view',
  -- News (view + approve)
  'news.view',
  'news.approve',
  -- Homepage (view + approve)
  'homepage.view',
  'homepage.approve',
  -- Media (view)
  'media.view',
  -- Gallery (view)
  'gallery.view',
  -- Reports (view + financial + export)
  'reports.view',
  'reports.financial',
  'reports.export',
  -- Approvals (view + approve)
  'approvals.view',
  'approvals.approve',
  -- Audit Logs (view)
  'audit_logs.view',
  'audit_logs.export'
]);

-- ============================================================
-- ADMIN: Delegated operational permissions
-- ============================================================
select public.assign_permissions_to_role('ADMIN', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management
  'products.view',
  'products.create',
  'products.update',
  'products.publish',
  'products.manage_availability',
  'products.manage_categories',
  -- Item Master (view + manage where authorized)
  'items.view',
  'items.create',
  'items.update',
  'items.publish',
  -- UOM Master (view)
  'uoms.view',
  -- Price Master (view selling prices)
  'prices.view',
  -- Inventory
  'inventory.view',
  'inventory.adjust',
  -- Tree Nursery
  'tree_nursery.view',
  'tree_nursery.manage',
  -- Seedlings
  'seedlings.view',
  'seedlings.manage',
  -- Farm Inputs
  'farm_inputs.view',
  'farm_inputs.manage',
  -- Suppliers
  'suppliers.view',
  'suppliers.create',
  'suppliers.update',
  -- Customers
  'customers.view',
  'customers.create',
  'customers.update',
  -- Quotations
  'quotations.view',
  'quotations.create',
  'quotations.update',
  'quotations.send',
  -- Enquiries
  'support_tickets.view',
  'support_tickets.create',
  'support_tickets.update',
  -- News
  'news.view',
  'news.create',
  'news.update',
  'news.publish',
  -- Homepage
  'homepage.view',
  'homepage.edit',
  'homepage.publish',
  -- Media
  'media.view',
  'media.upload',
  'media.update',
  'media.organize',
  -- Gallery
  'gallery.view',
  'gallery.upload',
  'gallery.update',
  -- Reports
  'reports.view',
  -- Audit Logs (view)
  'audit_logs.view'
]);

-- ============================================================
-- MANAGER: Departmental management permissions
-- ============================================================
select public.assign_permissions_to_role('MANAGER', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management (scoped to assigned branches/divisions)
  'products.view',
  'products.create',
  'products.update',
  'products.publish',
  'products.manage_availability',
  'products.manage_categories',
  -- Item Master
  'items.view',
  'items.create',
  'items.update',
  'items.publish',
  -- UOM Master
  'uoms.view',
  -- Price Master
  'prices.view',
  'prices.propose',
  -- Inventory
  'inventory.view',
  'inventory.adjust',
  -- Tree Nursery
  'tree_nursery.view',
  'tree_nursery.manage',
  -- Seedlings
  'seedlings.view',
  'seedlings.manage',
  -- Farm Inputs
  'farm_inputs.view',
  'farm_inputs.manage',
  -- Suppliers
  'suppliers.view',
  -- Customers
  'customers.view',
  'customers.create',
  'customers.update',
  -- Quotations
  'quotations.view',
  'quotations.create',
  'quotations.update',
  'quotations.send',
  -- Enquiries
  'support_tickets.view',
  'support_tickets.create',
  'support_tickets.update',
  'support_tickets.assign',
  -- News
  'news.view',
  'news.create',
  'news.update',
  -- Media
  'media.view',
  'media.upload',
  'media.update',
  -- Gallery
  'gallery.view',
  'gallery.upload',
  -- Reports
  'reports.view'
]);

-- ============================================================
-- DIGITAL_MARKETER: Content and marketing
-- ============================================================
select public.assign_permissions_to_role('DIGITAL_MARKETER', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management (view published)
  'products.view',
  -- Item Master (view)
  'items.view',
  -- Price Master (view selling)
  'prices.view',
  -- News
  'news.view',
  'news.create',
  'news.update',
  'news.publish',
  -- Homepage
  'homepage.view',
  'homepage.edit',
  'homepage.publish',
  -- Media
  'media.view',
  'media.upload',
  'media.update',
  'media.organize',
  -- Gallery
  'gallery.view',
  'gallery.upload',
  'gallery.update',
  -- Reports
  'reports.view'
]);

-- ============================================================
-- CAMERAMAN: Media capture
-- ============================================================
select public.assign_permissions_to_role('CAMERAMAN', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management (view)
  'products.view',
  -- Media
  'media.view',
  'media.upload',
  'media.update',
  'media.organize',
  -- Gallery
  'gallery.view',
  'gallery.upload',
  'gallery.update',
  -- Tree Nursery
  'tree_nursery.view',
  -- Seedlings
  'seedlings.view',
  -- Farm Inputs
  'farm_inputs.view'
]);

-- ============================================================
-- SALES_REP: Customer-facing sales
-- ============================================================
select public.assign_permissions_to_role('SALES_REP', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management (view)
  'products.view',
  -- Item Master (view)
  'items.view',
  -- Price Master (view selling)
  'prices.view',
  -- Customers
  'customers.view',
  'customers.create',
  'customers.update',
  -- Quotations
  'quotations.view',
  'quotations.create',
  'quotations.update',
  'quotations.send',
  -- Orders
  'orders.view',
  -- Invoices
  'invoices.view',
  -- Payments (view status)
  'payments.view',
  -- Customer Care
  'support_tickets.view',
  'support_tickets.create',
  'support_tickets.update',
  -- Media
  'media.view',
  -- Reports
  'reports.view'
]);

-- ============================================================
-- CUSTOMER_CARE: Support operations
-- ============================================================
select public.assign_permissions_to_role('CUSTOMER_CARE', array[
  -- Dashboard
  'dashboard.view',
  -- Product Management (view)
  'products.view',
  -- Price Master (view selling)
  'prices.view',
  -- Customers
  'customers.view',
  'customers.update',
  -- Quotations
  'quotations.view',
  -- Support Tickets
  'support_tickets.view',
  'support_tickets.create',
  'support_tickets.update',
  'support_tickets.assign',
  'support_tickets.escalate',
  -- Complaints
  'complaints.view',
  'complaints.create',
  'complaints.update',
  'complaints.escalate',
  -- Feedback
  'feedback.view',
  -- Reports
  'reports.view'
]);

-- ============================================================
-- FINANCE_OFFICER: Financial operations
-- ============================================================
select public.assign_permissions_to_role('FINANCE_OFFICER', array[
  -- Dashboard
  'dashboard.view',
  -- Price Master (view cost)
  'prices.view',
  'prices.view_cost',
  -- Customers
  'customers.view',
  -- Invoices
  'invoices.view',
  -- Payments
  'payments.view',
  'payments.verify',
  'payments.allocate',
  'payments.reconcile',
  -- M-Pesa
  'mpesa.view',
  'mpesa.reconcile',
  -- Complaints (financial)
  'complaints.view',
  -- Reports
  'reports.view',
  'reports.financial',
  'reports.export'
]);

-- ============================================================
-- CUSTOMER: Portal access
-- ============================================================
select public.assign_permissions_to_role('CUSTOMER', array[
  -- Public content
  'products.view',
  'prices.view',
  'news.view',
  'media.view',
  'gallery.view',
  -- Quotations (own)
  'quotations.view',
  -- Orders (own)
  'orders.view',
  -- Invoices (own)
  'invoices.view',
  -- Payments (own)
  'payments.view',
  -- Support (own)
  'support_tickets.view',
  'support_tickets.create',
  'support_tickets.update',
  -- Complaints (own)
  'complaints.view',
  'complaints.create',
  -- Feedback
  'feedback.view',
  'feedback.create'
]);

-- ============================================================
-- Update role sort_order for proper display
-- ============================================================
update public.system_roles set sort_order = 1 where code = 'SUPER_ADMIN';
update public.system_roles set sort_order = 2 where code = 'DIRECTOR';
update public.system_roles set sort_order = 3 where code = 'ADMIN';
update public.system_roles set sort_order = 4 where code = 'MANAGER';
update public.system_roles set sort_order = 5 where code = 'DIGITAL_MARKETER';
update public.system_roles set sort_order = 6 where code = 'CAMERAMAN';
update public.system_roles set sort_order = 7 where code = 'SALES_REP';
update public.system_roles set sort_order = 8 where code = 'CUSTOMER_CARE';
update public.system_roles set sort_order = 9 where code = 'FINANCE_OFFICER';
update public.system_roles set sort_order = 10 where code = 'CUSTOMER';