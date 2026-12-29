'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Search,
  Filter,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  X,
  Shield,
  Key,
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

interface Permission {
  id: string;
  code: string;
  name: string;
  description: string | null;
  module: string;
  action: string;
  is_system: boolean;
}

interface RolePermission {
  role_id: string;
  role_code: string;
  role_name: string;
  permissions: string[];
}

const MODULES = [
  'Dashboard',
  'Branch Management',
  'Product Management',
  'Item Master',
  'UOM Master',
  'Price Master',
  'Inventory',
  'Tree Nursery',
  'Seedlings',
  'Farm Inputs',
  'Suppliers',
  'Customers',
  'Quotations',
  'Orders',
  'Invoices',
  'Payments',
  'M-Pesa',
  'Customer Care',
  'Complaints',
  'Feedback',
  'News',
  'Homepage Content',
  'Media Library',
  'Gallery',
  'Reports',
  'User Management',
  'Role Management',
  'System Settings',
  'Audit Logs',
  'Approvals',
  'Access Reviews',
];

export function PermissionManagementPage() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<RolePermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [rolePermissions, setRolePermissions] = useState<Record<string, boolean>>({});

  const fetchData = async () => {
    try {
      const [permsRes, rolesRes] = await Promise.all([
        fetch('/api/admin/system/permissions'),
        fetch('/api/admin/system/roles/with-permissions'),
      ]);
      
      if (permsRes.ok) {
        const data = await permsRes.json();
        setPermissions(data.permissions || []);
      }
      if (rolesRes.ok) {
        const data = await rolesRes.json();
        setRoles(data.roles || []);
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

  const handleAssignClick = (role: RolePermission) => {
    setSelectedRole(role.role_id);
    // Initialize with current permissions
    const perms: Record<string, boolean> = {};
    permissions.forEach(p => {
      perms[p.code] = role.permissions.includes(p.code);
    });
    setRolePermissions(perms);
    setAssignDialogOpen(true);
  };

  const handlePermissionChange = (permissionCode: string, checked: boolean) => {
    setRolePermissions(prev => ({ ...prev, [permissionCode]: checked }));
  };

  const handleSaveAssignments = async () => {
    if (!selectedRole) return;
    
    const permissionCodes = Object.entries(rolePermissions)
      .filter(([, checked]) => checked)
      .map(([code]) => code);

    try {
      const res = await fetch(`/api/admin/system/roles/${selectedRole}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissionCodes }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Permissions updated successfully!');
        setAssignDialogOpen(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
      } else {
        toast.error(data.error || 'Failed to update permissions');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const filteredPermissions = permissions.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase());
    const matchesModule = !moduleFilter || p.module === moduleFilter;
    return matchesSearch && matchesModule;
  });

  // Group permissions by module
  const permissionsByModule = filteredPermissions.reduce((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {} as Record<string, Permission[]>);

  const sortedModules = Object.keys(permissionsByModule).sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Permission Management</h1>
          <p className="text-muted-foreground">
            View and configure granular permissions across all modules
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
                placeholder="Search permissions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={moduleFilter} onValueChange={setModuleFilter}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Filter by Module" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Modules</SelectItem>
                {MODULES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Permissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Permissions</CardTitle>
        </CardHeader>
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
                    <TableHead className="w-8"><input type="checkbox" /></TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="w-24">System</TableHead>
                    <TableHead className="w-40">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedModules.map((module) => (
                    <tbody key={module}>
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={7} className="font-semibold px-4 py-2">
                          {module} ({permissionsByModule[module].length})
                        </TableCell>
                      </TableRow>
                      {permissionsByModule[module].map((perm) => (
                        <TableRow key={perm.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedRole ? rolePermissions[perm.code] : false}
                              onCheckedChange={() => {}}
                              disabled={!selectedRole}
                            />
                          </TableCell>
                          <TableCell className="font-mono text-sm">{perm.code}</TableCell>
                          <TableCell>{perm.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{perm.module}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{perm.action}</Badge>
                          </TableCell>
                          <TableCell>
                            {perm.is_system && (
                              <Badge variant="default">System</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {selectedRole && (
                              <Checkbox
                                checked={rolePermissions[perm.code] || false}
                                onCheckedChange={(checked: boolean) => handlePermissionChange(perm.code, checked)}
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Permission Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Role Permission Matrix
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">Role</TableHead>
                  {sortedModules.map(module => (
                    <TableHead key={module} className="text-center">
                      {module} ({permissionsByModule[module]?.length || 0})
                    </TableHead>
                  ))}
                  <TableHead className="w-32">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map(role => (
                  <TableRow key={role.role_id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-primary" />
                        <span>{role.role_name}</span>
                        <Badge variant="secondary">{role.role_code}</Badge>
                      </div>
                    </TableCell>
                    {sortedModules.map(module => {
                      const modulePerms = permissionsByModule[module] || [];
                      const grantedCount = modulePerms.filter(p => role.permissions.includes(p.code)).length;
                      return (
                        <TableCell key={module} className="text-center">
                          <div className={cn(
                            'inline-flex items-center justify-center rounded px-2 py-1 text-xs font-medium',
                            grantedCount === modulePerms.length && modulePerms.length > 0 ? 'bg-green-100 text-green-700' :
                            grantedCount > 0 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          )}>
                            {grantedCount}/{modulePerms.length}
                          </div>
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAssignClick(role)}
                      >
                        <Key className="h-3.5 w-3.5 mr-1" />
                        Assign
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assign Permissions Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Assign Permissions to Role</DialogTitle>
          </DialogHeader>
          <div className="p-4 space-y-4">
            {sortedModules.map(module => (
              <div key={module} className="space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground">{module}</h4>
                <div className="flex flex-wrap gap-2">
                  {permissionsByModule[module].map(perm => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer"
                    >
                      <Checkbox
                        checked={rolePermissions[perm.code] || false}
                        onCheckedChange={(checked: boolean) => handlePermissionChange(perm.code, checked)}
                      />
                      <span className="text-sm">{perm.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <DialogFooter>
              <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveAssignments}>
                Save Permissions
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}

export default PermissionManagementPage;