export type SystemRoleCode =
  | 'SUPER_ADMIN'
  | 'DIRECTOR'
  | 'ADMIN'
  | 'MANAGER'
  | 'DIGITAL_MARKETER'
  | 'CAMERAMAN'
  | 'SALES_REP'
  | 'CUSTOMER_CARE'
  | 'FINANCE_OFFICER'
  | 'CUSTOMER';

export type PermissionAction =
  | 'VIEW'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'ARCHIVE'
  | 'PUBLISH'
  | 'APPROVE'
  | 'IMPORT'
  | 'EXPORT'
  | 'ASSIGN'
  | 'MANAGE'
  | 'CONFIGURE'
  | 'VIEW_ALL'
  | 'VIEW_COST'
  | 'PROPOSE';

export type PermissionModule =
  | 'Dashboard'
  | 'Branch Management'
  | 'Product Management'
  | 'Item Master'
  | 'UOM Master'
  | 'Price Master'
  | 'Inventory'
  | 'Tree Nursery'
  | 'Seedlings'
  | 'Farm Inputs'
  | 'Suppliers'
  | 'Customers'
  | 'Quotations'
  | 'Orders'
  | 'Invoices'
  | 'Payments'
  | 'M-Pesa'
  | 'Customer Care'
  | 'Complaints'
  | 'Feedback'
  | 'News'
  | 'Homepage Content'
  | 'Media Library'
  | 'Gallery'
  | 'Reports'
  | 'User Management'
  | 'Role Management'
  | 'System Settings'
  | 'Audit Logs'
  | 'Approvals'
  | 'Access Reviews';

export interface Permission {
  id: string;
  code: string;
  name: string;
  description: string | null;
  module: PermissionModule;
  action: PermissionAction;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface SystemRole {
  id: string;
  code: SystemRoleCode;
  name: string;
  description: string | null;
  role_type: 'system' | 'custom';
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface RolePermission {
  role_id: string;
  permission_id: string;
  created_at: string;
}

export interface Branch {
  id: string;
  branch_code: string;
  branch_name: string;
  branch_type: 'HEAD_OFFICE' | 'TREE_NURSERY' | 'SEEDLINGS' | 'SALES_BRANCH' | 'WAREHOUSE' | 'DISTRIBUTION_POINT' | 'OTHER';
  description: string | null;
  physical_address: string | null;
  county: string | null;
  town: string | null;
  telephone: string | null;
  email: string | null;
  manager_id: string | null;
  is_head_office: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchDivision {
  branch_id: string;
  division_id: string;
  is_active: boolean;
  created_at: string;
}

export interface UserBranchAccess {
  id: string;
  user_id: string;
  branch_id: string;
  access_level: 'standard' | 'manager' | 'admin';
  is_primary: boolean;
  granted_by: string | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserDivisionAccess {
  id: string;
  user_id: string;
  division_id: string;
  access_level: 'standard' | 'manager' | 'admin';
  granted_by: string | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRoleAssignment {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by: string | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface UserPermissionOverride {
  id: string;
  user_id: string;
  permission_id: string;
  effect: 'ALLOW' | 'DENY';
  branch_id: string | null;
  division_id: string | null;
  reason: string;
  granted_by: string | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  permissions?: Permission;
}

export interface CustomerAssignment {
  id: string;
  customer_id: string;
  sales_rep_id: string;
  branch_id: string | null;
  assigned_by: string | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ApprovalRequest {
  id: string;
  reference: string;
  request_type: string;
  requested_action: string;
  requesting_user_id: string;
  affected_user_id: string | null;
  affected_resource_type: string | null;
  affected_resource_id: string | null;
  previous_config: Record<string, unknown> | null;
  proposed_config: Record<string, unknown> | null;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'cancelled';
  required_approvals: number;
  received_approvals: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApprovalAction {
  id: string;
  approval_request_id: string;
  approver_id: string;
  action: 'approve' | 'reject';
  comment: string | null;
  created_at: string;
}

export interface AccessReviewBatch {
  id: string;
  name: string;
  description: string | null;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  reviewer_id: string;
  scope_filter: Record<string, unknown> | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccessReviewItem {
  id: string;
  batch_id: string;
  user_id: string;
  role_assignments: unknown[];
  branch_assignments: unknown[];
  division_assignments: unknown[];
  permission_overrides: unknown[];
  recommendation: 'confirm' | 'revoke' | 'modify' | null;
  reviewer_comment: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface ExtendedProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  employee_number: string | null;
  department: string | null;
  position: string | null;
  primary_branch_id: string | null;
  account_status: 'active' | 'suspended' | 'deactivated' | 'pending_invitation';
  access_start_date: string | null;
  access_expiry_date: string | null;
  last_login_at: string | null;
  invited_by: string | null;
  invitation_sent_at: string | null;
  invitation_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserWithAccess {
  user: ExtendedProfile;
  roles: SystemRole[];
  permissions: Permission[];
  branch_access: UserBranchAccess[];
  division_access: UserDivisionAccess[];
  permission_overrides: UserPermissionOverride[];
}

export interface EffectivePermission {
  permission_code: string;
  permission_name: string;
  module: string;
  action: string;
  source: 'role' | 'override_allow' | 'override_deny';
  granted: boolean;
}

export type BranchType = Branch['branch_type'];
export type AccountStatus = ExtendedProfile['account_status'];
export type AccessLevel = UserBranchAccess['access_level'];
export type OverrideEffect = UserPermissionOverride['effect'];
export type ApprovalStatus = ApprovalRequest['status'];
export type ApprovalActionType = ApprovalAction['action'];
export type ReviewStatus = AccessReviewBatch['status'];
export type ReviewRecommendation = AccessReviewItem['recommendation'];

export interface AuthUser {
  id: string;
  email: string | undefined;
  profile: ExtendedProfile | null;
  roles: SystemRole[];
  permissions: Permission[];
  branchAccess: UserBranchAccess[];
  divisionAccess: UserDivisionAccess[];
  permissionOverrides: UserPermissionOverride[];
}