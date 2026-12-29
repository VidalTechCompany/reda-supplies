'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Search,
  Filter,
  Building2,
  Users,
  Plus,
  Minus,
  Loader2,
  AlertCircle,
  CheckCircle,
  X,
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
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface UserWithBranchAccess {
  id: string;
  full_name: string;
  email: string;
  employee_number: string;
  department: string;
  position: string;
  primary_branch_id: string;
  primary_branch_name: string;
  primary_branch_code: string;
  roles: Array<{ code: string; name: string }>;
  branch_access: Array<{
    branch_id: string;
    branch_name: string;
    branch_code: string;
    is_primary: boolean;
    access_level: string;
  }>;
}

interface Branch {
  id: string;
  branch_code: string;
  branch_name: string;
  branch_type: string;
  is_active: boolean;
}

export function BranchAccessPage() {
  const [users, setUsers] = useState<UserWithBranchAccess[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithBranchAccess | null>(null);
  const [formData, setFormData] = useState<{
    primary_branch_id: string;
    additional_branch_ids: string[];
    access_level: string;
    expires_at: string;
  }>({
    primary_branch_id: '',
    additional_branch_ids: [],
    access_level: 'standard',
    expires_at: '',
  });

  const fetchData = async () => {
    try {
      const [usersRes, branchesRes] = await Promise.all([
        fetch('/api/admin/system/branch-access/users'),
        fetch('/api/admin/system/branches/active'),
      ]);
      
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users || []);
      }
      if (branchesRes.ok) {
        const data = await branchesRes.json();
        setBranches(data.branches || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  const handleAssignClick = (user: UserWithBranchAccess) => {
    setSelectedUser(user);
    setFormData({
      primary_branch_id: user.primary_branch_id,
      additional_branch_ids: user.branch_access
        .filter(b => !b.is_primary)
        .map(b => b.branch_id),
      access_level: 'standard',
      expires_at: '',
    });
    setAssignDialogOpen(true);
  };

  const handleBranchChange = (branchId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      additional_branch_ids: checked
        ? [...prev.additional_branch_ids, branchId]
        : prev.additional_branch_ids.filter(b => b !== branchId),
    }));
  };

  const handlePrimaryBranchChange = (branchId: string) => {
    setFormData(prev => ({ ...prev, primary_branch_id: branchId }));
  };

  const handleSaveAssignments = async () => {
    if (!selectedUser) return;
    
    try {
      // Update primary branch
      const profileRes = await fetch(`/api/admin/system/users/${selectedUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primary_branch_id: formData.primary_branch_id }),
      });

      if (!profileRes.ok) {
        const data = await profileRes.json();
        throw new Error(data.error || 'Failed to update primary branch');
      }

      // Remove existing branch access
      const deleteRes = await fetch(`/api/admin/system/branch-access/${selectedUser.id}`, {
        method: 'DELETE',
      });

      // Assign primary branch
      const primaryRes = await fetch('/api/admin/system/branch-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: selectedUser.id,
          branch_id: formData.primary_branch_id,
          access_level: formData.access_level,
          is_primary: true,
          expires_at: formData.expires_at || null,
        }),
      });

      // Assign additional branches
      for (const branchId of formData.additional_branch_ids) {
        if (branchId !== formData.primary_branch_id) {
          await fetch('/api/admin/system/branch-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: selectedUser.id,
              branch_id: branchId,
              access_level: 'standard',
              is_primary: false,
              expires_at: formData.expires_at || null,
            }),
          });
        }
      }

      toast.success('Branch assignments updated successfully!');
      setAssignDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update branch assignments');
    }
  };

  const handleRemoveBranch = async (userId: string, branchId: string) => {
    if (!confirm('Remove this branch assignment?')) return;

    try {
      const res = await fetch(`/api/admin/system/branch-access/${userId}/${branchId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Branch assignment removed!');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
      } else {
        toast.error(data.error || 'Failed to remove branch assignment');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.employee_number.toLowerCase().includes(search.toLowerCase());
    const matchesBranch = !branchFilter || user.branch_access.some(b => b.branch_id === branchFilter);
    const matchesRole = !roleFilter || user.roles.some(r => r.code === roleFilter);
    return matchesSearch && matchesBranch && matchesRole;
  });

  const getRoleBadge = (roleCode: string) => {
    const colors: Record<string, string> = {
      SUPER_ADMIN: 'bg-purple-100 text-purple-700',
      DIRECTOR: 'bg-red-100 text-red-700',
      ADMIN: 'bg-blue-100 text-blue-700',
      MANAGER: 'bg-green-100 text-green-700',
      DIGITAL_MARKETER: 'bg-pink-100 text-pink-700',
      CAMERAMAN: 'bg-orange-100 text-orange-700',
      SALES_REP: 'bg-indigo-100 text-indigo-700',
      CUSTOMER_CARE: 'bg-teal-100 text-teal-700',
      FINANCE_OFFICER: 'bg-amber-100 text-amber-700',
      CUSTOMER: 'bg-gray-100 text-gray-700',
    };
    return (
      <Badge className={colors[roleCode] || 'bg-gray-100 text-gray-700'}>
        {roleCode.replace('_', ' ')}
      </Badge>
    );
  };

  const getAccessLevelBadge = (level: string) => {
    const colors: Record<string, string> = {
      standard: 'bg-gray-100 text-gray-700',
      manager: 'bg-blue-100 text-blue-700',
      admin: 'bg-purple-100 text-purple-700',
    };
    return (
      <Badge variant="secondary" className={colors[level]}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Branch Access Assignment</h1>
          <p className="text-muted-foreground">
            Assign employees to branches and manage their access levels
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={branchFilter} onValueChange={setBranchFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Branches</SelectItem>
                {branches.map(b => <SelectItem key={b.id} value={b.id}>{b.branch_name} ({b.branch_code})</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                <SelectItem value="DIRECTOR">Director</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="MANAGER">Manager</SelectItem>
                <SelectItem value="SALES_REP">Sales Rep</SelectItem>
                <SelectItem value="CUSTOMER_CARE">Customer Care</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Assignment Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-48">Employee</TableHead>
                    <TableHead className="w-32">ID</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Primary Branch</TableHead>
                    <TableHead>Additional Branches</TableHead>
                    <TableHead className="w-40">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No employees found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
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
                          <div className="flex flex-wrap gap-1">
                            {user.roles.map(role => getRoleBadge(role.code))}
                          </div>
                        </TableCell>
                        <TableCell>
                          {user.primary_branch_name ? (
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3 text-primary" />
                              <span className="font-medium">{user.primary_branch_name}</span>
                              <Badge variant="secondary" className="ml-1">Primary</Badge>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Not assigned</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {user.branch_access.filter(b => !b.is_primary).map(branch => (
                            <div key={branch.branch_id} className="flex items-center gap-1 text-sm">
                              <Building2 className="h-3 w-3 text-muted-foreground" />
                              <span>{branch.branch_name}</span>
                              <Badge variant="outline" className="ml-1">
                                {branch.access_level}
                              </Badge>
                            </div>
                          ))}
                          {user.branch_access.filter(b => !b.is_primary).length === 0 && (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAssignClick(user)}
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" />
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Branch Access</DialogTitle>
            <p className="text-sm text-muted-foreground">
              {selectedUser?.full_name} ({selectedUser?.employee_number})
            </p>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSaveAssignments(); }} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Primary Branch *</Label>
              <Select
                value={formData.primary_branch_id}
                onValueChange={handlePrimaryBranchChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select primary branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map(b => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.branch_name} ({b.branch_code}) - {b.branch_type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Access Level</Label>
              <Select
                value={formData.access_level}
                onValueChange={(value) => setFormData({ ...formData, access_level: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select access level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Additional Branches</Label>
              <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto border rounded p-2">
                {branches.map(branch => (
                  <label
                    key={branch.id}
                    className={cn(
                      'flex items-center gap-2 rounded px-2 py-1 hover:bg-muted cursor-pointer',
                      formData.additional_branch_ids.includes(branch.id) ? 'bg-primary/10' : ''
                    )}
                  >
                    <Checkbox
                      checked={formData.additional_branch_ids.includes(branch.id)}
                      onCheckedChange={(checked: boolean) => handleBranchChange(branch.id, checked)}
                    />
                    <span className="text-sm">{branch.branch_name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="expires_at">Expiry Date (Optional)</Label>
              <Input
                id="expires_at"
                type="date"
                value={formData.expires_at}
                onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAssignDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Assignments</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}

export default BranchAccessPage;