'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Search,
  Filter,
  Building2,
  Users,
  Plus,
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
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface UserWithDivisionAccess {
  id: string;
  full_name: string;
  email: string;
  employee_number: string;
  department: string;
  position: string;
  roles: Array<{ code: string; name: string }>;
  division_access: Array<{
    division_id: string;
    division_name: string;
    access_level: string;
  }>;
}

const DIVISION_OPTIONS = [
  { value: 'TREE_NURSERY', label: 'Tree Nursery' },
  { value: 'SEEDLINGS', label: 'Seedlings' },
  { value: 'FARM_INPUTS', label: 'Farm Inputs' },
];

export function DivisionAccessPage() {
  const [users, setUsers] = useState<UserWithDivisionAccess[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithDivisionAccess | null>(null);
  const [formData, setFormData] = useState<{
    division_ids: string[];
    access_level: string;
    expires_at: string;
  }>({
    division_ids: [],
    access_level: 'standard',
    expires_at: '',
  });

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/system/division-access/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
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

  const handleAssignClick = (user: UserWithDivisionAccess) => {
    setSelectedUser(user);
    setFormData({
      division_ids: user.division_access.map(d => d.division_id),
      access_level: 'standard',
      expires_at: '',
    });
    setAssignDialogOpen(true);
  };

  const handleDivisionChange = (divisionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      division_ids: checked
        ? [...prev.division_ids, divisionId]
        : prev.division_ids.filter(d => d !== divisionId),
    }));
  };

  const handleSaveAssignments = async () => {
    if (!selectedUser) return;
    
    try {
      // Remove existing division access
      await fetch(`/api/admin/system/division-access/${selectedUser.id}`, {
        method: 'DELETE',
      });

      // Assign new divisions
      for (const divisionId of formData.division_ids) {
        await fetch('/api/admin/system/division-access', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: selectedUser.id,
            division_id: divisionId,
            access_level: formData.access_level,
            expires_at: formData.expires_at || null,
          }),
        });
      }

      toast.success('Division assignments updated successfully!');
      setAssignDialogOpen(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update division assignments');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.employee_number.toLowerCase().includes(search.toLowerCase());
    const matchesDivision = !divisionFilter || user.division_access.some(d => d.division_id === divisionFilter);
    const matchesRole = !roleFilter || user.roles.some(r => r.code === roleFilter);
    return matchesSearch && matchesDivision && matchesRole;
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
          <h1 className="text-2xl font-bold tracking-tight">Division Access Assignment</h1>
          <p className="text-muted-foreground">
            Assign employees to business divisions and manage their access levels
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
            <Select value={divisionFilter} onValueChange={setDivisionFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Division" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Divisions</SelectItem>
                {DIVISION_OPTIONS.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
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
                    <TableHead>Assigned Divisions</TableHead>
                    <TableHead className="w-40">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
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
                          {user.division_access.map(division => (
                            <div key={division.division_id} className="flex items-center gap-1 text-sm">
                              <Building2 className="h-3 w-3 text-primary" />
                              <span>{division.division_name}</span>
                              <Badge variant="outline" className="ml-1">
                                {division.access_level}
                              </Badge>
                            </div>
                          ))}
                          {user.division_access.length === 0 && (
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Division Access</DialogTitle>
            <p className="text-sm text-muted-foreground">
              {selectedUser?.full_name} ({selectedUser?.employee_number})
            </p>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSaveAssignments(); }} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Business Divisions</Label>
              <div className="space-y-2">
                {DIVISION_OPTIONS.map(division => (
                  <label
                    key={division.value}
                    className={cn(
                      'flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer',
                      formData.division_ids.includes(division.value) ? 'bg-primary/10' : ''
                    )}
                  >
                    <Checkbox
                      checked={formData.division_ids.includes(division.value)}
                      onCheckedChange={(checked: boolean) => handleDivisionChange(division.value, checked)}
                    />
                    <span className="text-sm">{division.label}</span>
                  </label>
                ))}
              </div>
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

export default DivisionAccessPage;