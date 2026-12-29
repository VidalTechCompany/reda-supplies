'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  Eye,
  Edit,
  UserPlus,
  Shield,
  MapPin,
  Building2,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Key } from 'lucide-react';

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  employee_number: string;
  department: string;
  position: string;
  account_status: string;
  primary_branch_id: string;
  primary_branch_name: string;
  roles: Array<{ code: string; name: string }>;
  last_login_at: string | null;
  created_at: string;
}

const STATUS_BADGES: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: 'Active', variant: 'default' },
  suspended: { label: 'Suspended', variant: 'destructive' },
  deactivated: { label: 'Deactivated', variant: 'secondary' },
  pending_invitation: { label: 'Pending Invitation', variant: 'outline' },
};

const ROLE_BADGES: Record<string, { label: string; color: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', color: 'bg-purple-100 text-purple-700' },
  DIRECTOR: { label: 'Director', color: 'bg-red-100 text-red-700' },
  ADMIN: { label: 'Admin', color: 'bg-blue-100 text-blue-700' },
  MANAGER: { label: 'Manager', color: 'bg-green-100 text-green-700' },
  DIGITAL_MARKETER: { label: 'Digital Marketer', color: 'bg-pink-100 text-pink-700' },
  CAMERAMAN: { label: 'Cameraman', color: 'bg-orange-100 text-orange-700' },
  SALES_REP: { label: 'Sales Rep', color: 'bg-indigo-100 text-indigo-700' },
  CUSTOMER_CARE: { label: 'Customer Care', color: 'bg-teal-100 text-teal-700' },
  FINANCE_OFFICER: { label: 'Finance Officer', color: 'bg-amber-100 text-amber-700' },
  CUSTOMER: { label: 'Customer', color: 'bg-gray-100 text-gray-700' },
};

export function UserManagementTable() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 20;

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        search,
        status: statusFilter,
        role: roleFilter,
        branch: branchFilter,
      });
      const res = await fetch(`/api/admin/system/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setTotalPages(data.totalPages);
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to load users');
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [page, search, statusFilter, roleFilter, branchFilter]);

  const getStatusBadge = (status: string) => {
    const config = STATUS_BADGES[status] || { label: status, variant: 'outline' as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getRoleBadge = (roleCode: string) => {
    const config = ROLE_BADGES[roleCode] || { label: roleCode, color: 'bg-gray-100 text-gray-700' };
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSuspend = async (userId: string) => {
    if (!confirm('Are you sure you want to suspend this user?')) return;
    
    try {
      const res = await fetch(`/api/admin/system/users/${userId}/suspend`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('User suspended successfully!');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to suspend user');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/system/users/${userId}/activate`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('User activated successfully!');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to activate user');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage employee accounts, roles, and access assignments
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/system/access-reviews">
              <ClipboardList className="h-4 w-4 mr-2" />
              Access Reviews
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/system/users/invite">
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Staff
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search name, email, employee number..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="deactivated">Deactivated</SelectItem>
                <SelectItem value="pending_invitation">Pending Invitation</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                <SelectItem value="DIRECTOR">Director</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="MANAGER">Manager</SelectItem>
                <SelectItem value="DIGITAL_MARKETER">Digital Marketer</SelectItem>
                <SelectItem value="CAMERAMAN">Cameraman</SelectItem>
                <SelectItem value="SALES_REP">Sales Rep</SelectItem>
                <SelectItem value="CUSTOMER_CARE">Customer Care</SelectItem>
                <SelectItem value="FINANCE_OFFICER">Finance Officer</SelectItem>
                <SelectItem value="CUSTOMER">Customer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={branchFilter} onValueChange={(v) => { setBranchFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Branches</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setSearch(''); setStatusFilter(''); setRoleFilter(''); setBranchFilter(''); setPage(1); }}>
              <Filter className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-48">Employee</TableHead>
                      <TableHead className="w-32">ID</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="w-40">Department</TableHead>
                      <TableHead className="w-32">Position</TableHead>
                      <TableHead className="w-40">Role</TableHead>
                      <TableHead className="w-36">Branch</TableHead>
                      <TableHead className="w-32">Status</TableHead>
                      <TableHead className="w-40">Last Login</TableHead>
                      <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                          No users found
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((user) => (
                        <TableRow key={user.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div>
                              <p className="font-medium">{user.full_name || 'Unnamed'}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-mono text-muted-foreground">
                              {user.employee_number || '—'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {user.phone ? (
                                <p>{user.phone}</p>
                              ) : (
                                <p className="text-muted-foreground">—</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{user.department || '—'}</TableCell>
                          <TableCell className="text-sm">{user.position || '—'}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {user.roles.map((role) => getRoleBadge(role.code))}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3 text-muted-foreground" />
                              {user.primary_branch_name || '—'}
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(user.account_status)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(user.last_login_at)}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/system/users/${user.id}`}>
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Profile
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/system/users/${user.id}/edit`}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit Profile
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/system/users/${user.id}/roles`}>
                                    <Shield className="h-4 w-4 mr-2" />
                                    Assign Roles
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/system/users/${user.id}/permissions`}>
                                    <Key className="h-4 w-4 mr-2" />
                                    Permissions
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/system/users/${user.id}/access`}>
                                    <MapPin className="h-4 w-4 mr-2" />
                                    Branch Access
                                  </Link>
                                </DropdownMenuItem>
                                {user.account_status === 'active' && (
                                  <DropdownMenuItem className="text-destructive" onClick={() => handleSuspend(user.id)}>
                                    <AlertCircle className="h-4 w-4 mr-2" />
                                    Suspend Account
                                  </DropdownMenuItem>
                                )}
                                {user.account_status === 'suspended' && (
                                  <DropdownMenuItem className="text-green-600" onClick={() => handleActivate(user.id)}>
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Activate Account
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t p-4">
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Toaster />
    </div>
  );
}

import { ClipboardList } from 'lucide-react';

export default UserManagementTable;