import { describe, expect, it } from "vitest";
import {
  hasRole,
  isSuperAdmin,
  isDirector,
  hasPermission,
  hasBranchAccess,
  hasDivisionAccess,
  canAccess,
  isAccountActive,
} from "@/lib/rbac/auth";
import type { AuthUser, SystemRole, Permission, UserBranchAccess, UserDivisionAccess, UserPermissionOverride } from "@/lib/rbac/types";

function makeUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: "user-1",
    email: "test@example.com",
    profile: {
      id: "user-1",
      full_name: "Test User",
      phone: null,
      role: "ADMIN",
      employee_number: null,
      department: null,
      position: null,
      primary_branch_id: null,
      account_status: "active",
      access_start_date: null,
      access_expiry_date: null,
      last_login_at: null,
      invited_by: null,
      invitation_sent_at: null,
      invitation_accepted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    roles: [],
    permissions: [],
    branchAccess: [],
    divisionAccess: [],
    permissionOverrides: [],
    ...overrides,
  };
}

function makeRole(code: string): SystemRole {
  return {
    id: `role-${code}`,
    code: code as SystemRole["code"],
    name: code,
    description: null,
    role_type: "system",
    is_active: true,
    sort_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function makePermission(code: string): Permission {
  return {
    id: `perm-${code}`,
    code,
    name: code,
    description: null,
    module: "Dashboard" as Permission["module"],
    action: "VIEW" as Permission["action"],
    is_system: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

describe("RBAC auth utilities", () => {
  it("hasRole returns true when user has the role", () => {
    const user = makeUser({ roles: [makeRole("ADMIN")] });
    expect(hasRole(user, "ADMIN")).toBe(true);
  });

  it("hasRole returns false when user lacks the role", () => {
    const user = makeUser({ roles: [makeRole("ADMIN")] });
    expect(hasRole(user, "SUPER_ADMIN")).toBe(false);
  });

  it("isSuperAdmin returns true only for SUPER_ADMIN role", () => {
    const superAdmin = makeUser({ roles: [makeRole("SUPER_ADMIN")] });
    const admin = makeUser({ roles: [makeRole("ADMIN")] });
    expect(isSuperAdmin(superAdmin)).toBe(true);
    expect(isSuperAdmin(admin)).toBe(false);
    expect(isSuperAdmin(null)).toBe(false);
  });

  it("isDirector returns true only for DIRECTOR role", () => {
    const director = makeUser({ roles: [makeRole("DIRECTOR")] });
    expect(isDirector(director)).toBe(true);
    expect(isDirector(makeUser({ roles: [makeRole("ADMIN")] }))).toBe(false);
  });

  it("SUPER_ADMIN bypasses all permission checks", () => {
    const superAdmin = makeUser({ roles: [makeRole("SUPER_ADMIN")] });
    expect(hasPermission(superAdmin, "anything.at.all")).toBe(true);
  });

  it("hasPermission returns true when permission is in user.permissions", () => {
    const user = makeUser({ permissions: [makePermission("products.view")] });
    expect(hasPermission(user, "products.view")).toBe(true);
  });

  it("hasPermission returns false when permission is missing", () => {
    const user = makeUser({ permissions: [makePermission("products.view")] });
    expect(hasPermission(user, "products.create")).toBe(false);
  });

  it("DENY override blocks permission even if role grants it", () => {
    const user = makeUser({
      permissions: [makePermission("products.view")],
      permissionOverrides: [
        {
          id: "ov-1",
          user_id: "user-1",
          permission_id: "perm-products.view",
          effect: "DENY",
          branch_id: null,
          division_id: null,
          reason: "test",
          granted_by: null,
          starts_at: new Date().toISOString(),
          expires_at: null,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: makePermission("products.view"),
        },
      ],
    });
    expect(hasPermission(user, "products.view")).toBe(false);
  });

  it("ALLOW override grants permission not in role", () => {
    const user = makeUser({
      permissions: [],
      permissionOverrides: [
        {
          id: "ov-2",
          user_id: "user-1",
          permission_id: "perm-products.create",
          effect: "ALLOW",
          branch_id: null,
          division_id: null,
          reason: "test",
          granted_by: null,
          starts_at: new Date().toISOString(),
          expires_at: null,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: makePermission("products.create"),
        },
      ],
    });
    expect(hasPermission(user, "products.create")).toBe(true);
  });

  it("hasBranchAccess returns true for assigned branch", () => {
    const user = makeUser({
      branchAccess: [
        { id: "ba-1", user_id: "user-1", branch_id: "branch-1", access_level: "standard", is_primary: true, granted_by: null, starts_at: new Date().toISOString(), expires_at: null, is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ],
    });
    expect(hasBranchAccess(user, "branch-1")).toBe(true);
    expect(hasBranchAccess(user, "branch-2")).toBe(false);
  });

  it("hasDivisionAccess returns true for assigned division", () => {
    const user = makeUser({
      divisionAccess: [
        { id: "da-1", user_id: "user-1", division_id: "TREE_NURSERY", access_level: "standard", granted_by: null, starts_at: new Date().toISOString(), expires_at: null, is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ],
    });
    expect(hasDivisionAccess(user, "TREE_NURSERY")).toBe(true);
    expect(hasDivisionAccess(user, "SEEDLINGS")).toBe(false);
  });

  it("canAccess combines permission + branch + division", () => {
    const user = makeUser({
      permissions: [makePermission("products.view")],
      branchAccess: [
        { id: "ba-1", user_id: "user-1", branch_id: "branch-1", access_level: "standard", is_primary: true, granted_by: null, starts_at: new Date().toISOString(), expires_at: null, is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ],
      divisionAccess: [
        { id: "da-1", user_id: "user-1", division_id: "TREE_NURSERY", access_level: "standard", granted_by: null, starts_at: new Date().toISOString(), expires_at: null, is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ],
    });
    expect(canAccess(user, "products.view", { branchId: "branch-1", divisionId: "TREE_NURSERY" })).toBe(true);
    expect(canAccess(user, "products.view", { branchId: "branch-2", divisionId: "TREE_NURSERY" })).toBe(false);
    expect(canAccess(user, "products.view", { branchId: "branch-1", divisionId: "SEEDLINGS" })).toBe(false);
  });

  it("isAccountActive returns true only for active status", () => {
    const active = makeUser();
    const suspended = makeUser({ profile: { ...makeUser().profile!, account_status: "suspended" } });
    expect(isAccountActive(active)).toBe(true);
    expect(isAccountActive(suspended)).toBe(false);
    expect(isAccountActive(null)).toBe(false);
  });

  it("null user fails all checks", () => {
    expect(hasRole(null, "ADMIN")).toBe(false);
    expect(hasPermission(null, "products.view")).toBe(false);
    expect(hasBranchAccess(null, "branch-1")).toBe(false);
    expect(canAccess(null, "products.view")).toBe(false);
    expect(isAccountActive(null)).toBe(false);
  });
});
