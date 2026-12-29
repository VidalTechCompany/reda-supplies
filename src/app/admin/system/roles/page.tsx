'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Plus,
  Search,
  Shield,
  Copy,
  Edit,
  Trash2,
  Loader2,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  X,
  Users,
  Key,
  MoreHorizontal,
  Filter,
  XCircle,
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
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface Role {
  id: string;
  code: string;
  name: string;
  description: string | null;
  role_type: 'system' | 'custom';
  is_active: boolean;
  sort_order: number;
  permission_count: number;
  user_count: number;
  created_at: string;
}

const SPACING = {
  xs: 'gap-1.5',
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-6',
} as const;

const TOUCH_TARGET = 'min-h-[44px] min-w-[44px]';
const ICON_SIZE = 'h-4 w-4';
const ICON_SIZE_LG = 'h-5 w-5';

export function RoleManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [cloningRole, setCloningRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState<Partial<Role>>({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const fetchRoles = async () => {
    try {
      const res = await fetch('/api/admin/system/roles');
      if (res.ok) {
        const data = await res.json();
        setRoles(data.roles || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRoles();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        formDataToSend.append(key, String(value));
      }
    });

    try {
      const res = await fetch('/api/admin/system/roles', {
        method: 'POST',
        body: formDataToSend,
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Role created successfully!');
        setCreateDialogOpen(false);
        setFormData({});
        fetchRoles();
      } else {
        toast.error(data.error || 'Failed to create role');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole) return;

    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        formDataToSend.append(key, String(value));
      }
    });

    try {
      const res = await fetch(`/api/admin/system/roles/${editingRole.id}`, {
        method: 'PATCH',
        body: formDataToSend,
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Role updated successfully!');
        setEditingRole(null);
        setFormData({});
        fetchRoles();
      } else {
        toast.error(data.error || 'Failed to update role');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleClone = async (roleId: string, newCode: string, newName: string) => {
    try {
      const res = await fetch('/api/admin/system/roles/clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId, newCode, newName }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Role cloned successfully!');
        setCloningRole(null);
        fetchRoles();
      } else {
        toast.error(data.error || 'Failed to clone role');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleDeactivate = async (roleId: string) => {
    if (!confirm('Are you sure you want to deactivate this role? This will remove it from all users.')) return;

    try {
      const res = await fetch(`/api/admin/system/roles/${roleId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Role deactivated successfully!');
        fetchRoles();
      } else {
        toast.error(data.error || 'Failed to deactivate role');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const openEditDialog = (role: Role) => {
    if (role.role_type === 'system') {
      toast.error('Cannot edit system roles');
      return;
    }
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      is_active: role.is_active,
      sort_order: role.sort_order,
    });
  };

  const openCloneDialog = (role: Role) => {
    setCloningRole(role);
    setFormData({
      code: `${role.code}_COPY`,
      name: `${role.name} (Copy)`,
    });
  };

  const openCreateDialog = () => {
    setFormData({});
    setCreateDialogOpen(true);
  };

  const hasActiveFilters = typeFilter || statusFilter;

  const filteredRoles = roles.filter(role => {
    const matchesSearch = role.name.toLowerCase().includes(search.toLowerCase()) ||
      role.code.toLowerCase().includes(search.toLowerCase());
    const matchesType = !typeFilter || role.role_type === typeFilter;
    const matchesStatus = !statusFilter || (statusFilter === 'active' ? role.is_active : !role.is_active);
    return matchesSearch && matchesType && matchesStatus;
  });

  const getRoleTypeBadge = (type: string) => (
    <Badge
      variant={type === 'system' ? 'secondary' : 'outline'}
      className="text-xs px-2 py-0.5"
    >
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );

  const getStatusBadge = (active: boolean) => (
    <Badge
      variant={active ? 'default' : 'secondary'}
      className={cn(
        'text-xs px-2 py-0.5',
        active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </Badge>
  );

  const RoleCard = ({ role }: { role: Role }) => (
    <Card className="p-4 sm:p-5 transition-shadow hover:shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
              {role.code}
            </span>
            {getRoleTypeBadge(role.role_type)}
            {getStatusBadge(role.is_active)}
          </div>
          <h3 className="font-medium text-lg sm:text-base truncate">{role.name}</h3>
          {role.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2 sm:line-clamp-none">
              {role.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Key className={ICON_SIZE} />
              {role.permission_count} permissions
            </span>
            <span className="flex items-center gap-1">
              <Users className={ICON_SIZE} />
              {role.user_count} user{role.user_count !== 1 ? 's' : ''}
            </span>
            <span className="flex items-center gap-1">
              <Shield className={ICON_SIZE} />
              Sort: {role.sort_order}
            </span>
          </div>
        </div>
        <div className="flex flex-col sm:items-end gap-2 sm:flex-row sm:gap-2 shrink-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(TOUCH_TARGET, 'h-10 w-10 rounded-lg')}
                  asChild
                >
                  <a href={`/admin/system/roles/${role.id}`}>
                    <Shield className={ICON_SIZE_LG} />
                    <span className="sr-only">Manage permissions</span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" align="center">
                <p>Manage permissions</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {role.role_type === 'custom' && (
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(TOUCH_TARGET, 'h-10 w-10 rounded-lg')}
                      onClick={() => openEditDialog(role)}
                    >
                      <Edit className={ICON_SIZE_LG} />
                      <span className="sr-only">Edit role</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center">
                    <p>Edit role</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(TOUCH_TARGET, 'h-10 w-10 rounded-lg')}
                      onClick={() => openCloneDialog(role)}
                    >
                      <Copy className={ICON_SIZE_LG} />
                      <span className="sr-only">Clone role</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center">
                    <p>Clone role</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {role.user_count === 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(TOUCH_TARGET, 'h-10 w-10 rounded-lg text-destructive hover:bg-destructive/10')}
                        onClick={() => handleDeactivate(role.id)}
                      >
                        <Trash2 className={ICON_SIZE_LG} />
                        <span className="sr-only">Deactivate role</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" align="center">
                      <p>Deactivate role</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );

  const RoleRow = ({ role }: { role: Role }) => (
    <TableRow className="hover:bg-muted/50 transition-colors">
      <TableCell className="font-mono text-sm">
        <span className="truncate block max-w-[140px]">{role.code}</span>
      </TableCell>
      <TableCell className="font-medium">{role.name}</TableCell>
      <TableCell>{getRoleTypeBadge(role.role_type)}</TableCell>
      <TableCell className="text-sm text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
        {role.description || '—'}
      </TableCell>
      <TableCell className="text-sm font-mono text-center">{role.permission_count}</TableCell>
      <TableCell className="text-sm text-center">
        <span className="flex items-center justify-center gap-1">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          {role.user_count}
        </span>
      </TableCell>
      <TableCell className="text-center">{getStatusBadge(role.is_active)}</TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg')}
                  asChild
                >
                  <a href={`/admin/system/roles/${role.id}`}>
                    <Shield className={ICON_SIZE} />
                    <span className="sr-only">Manage permissions</span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left"><p>Manage permissions</p></TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg')}
                  asChild
                >
                  <a href={`/admin/system/roles/${role.id}/permissions`}>
                    <Key className={ICON_SIZE} />
                    <span className="sr-only">View permissions</span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left"><p>View permissions</p></TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {role.role_type === 'custom' && (
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg')}
                      onClick={() => openEditDialog(role)}
                    >
                      <Edit className={ICON_SIZE} />
                      <span className="sr-only">Edit role</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left"><p>Edit role</p></TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg')}
                      onClick={() => openCloneDialog(role)}
                    >
                      <Copy className={ICON_SIZE} />
                      <span className="sr-only">Clone role</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left"><p>Clone role</p></TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {role.user_count === 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg text-destructive hover:bg-destructive/10')}
                        onClick={() => handleDeactivate(role.id)}
                      >
                        <Trash2 className={ICON_SIZE} />
                        <span className="sr-only">Deactivate role</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="left"><p>Deactivate role</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </>
          )}
        </div>
      </TableCell>
    </TableRow>
  );

  return (
    <TooltipProvider>
      <div className="space-y-4 sm:space-y-5 lg:space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">Role Management</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Create and configure system roles and permissions
            </p>
          </div>
          <Button onClick={openCreateDialog} className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}>
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Create Custom Role</span>
            <span className="sm:hidden">Create Role</span>
          </Button>
        </div>

        {/* Search & Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
              {/* Search */}
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                  placeholder="Search roles by name or code…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 w-full sm:max-w-md"
                  aria-label="Search roles"
                />
              </div>

              {/* Filter Toggle (Mobile) */}
              <div className="flex items-center gap-2 sm:hidden">
                <Button
                  variant={hasActiveFilters ? 'default' : 'outline'}
                  size="sm"
                  className={cn(TOUCH_TARGET, 'gap-1.5')}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <Filter className="h-4 w-4" />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {Number(!!typeFilter) + Number(!!statusFilter)}
                    </span>
                  )}
                </Button>
                {search && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(TOUCH_TARGET, 'h-9 w-9 rounded-lg')}
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Filter Controls */}
              <div
                className={cn(
                  'flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3',
                  filtersOpen ? 'block' : 'sm:flex hidden'
                )}
              >
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Types</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                {(typeFilter || statusFilter) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}
                    onClick={() => { setTypeFilter(''); setStatusFilter(''); }}
                  >
                    <X className="h-3.5 w-3.5 mr-1.5" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="hidden sm:block text-sm text-muted-foreground">
          {loading
            ? 'Loading…'
            : filteredRoles.length === 1
            ? '1 role found'
            : filteredRoles.length === 0
            ? 'No roles found'
            : `${filteredRoles.length} roles found`}
          {search && <span> matching “{search}”</span>}
        </div>

        {/* Content */}
        <Card className="overflow-hidden">
          {loading ? (
            <CardContent className="flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading roles" />
            </CardContent>
          ) : filteredRoles.length === 0 ? (
            <CardContent className="flex flex-col items-center justify-center min-h-[200px] sm:min-h-[300px] px-4 text-center">
              <Shield className="h-12 w-12 text-muted-foreground/30 mb-3" aria-hidden />
              <h3 className="text-lg font-medium text-foreground mb-1">
                {search || hasActiveFilters ? 'No matching roles' : 'No roles yet'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                {search || hasActiveFilters
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first custom role to get started.'}
              </p>
              {!search && !hasActiveFilters && (
                <Button onClick={openCreateDialog} className="mt-4" size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Custom Role
                </Button>
              )}
            </CardContent>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="block sm:hidden">
                <CardContent className="p-3 sm:p-4 space-y-3">
                  {filteredRoles.map((role) => (
                    <RoleCard key={role.id} role={role} />
                  ))}
                </CardContent>
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border bg-muted/50">
                      <TableHead className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Code
                      </TableHead>
                      <TableHead className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Name
                      </TableHead>
                      <TableHead className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Type
                      </TableHead>
                      <TableHead className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden md:table-cell">
                        Description
                      </TableHead>
                      <TableHead className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                        Permissions
                      </TableHead>
                      <TableHead className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                        Users
                      </TableHead>
                      <TableHead className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                        Status
                      </TableHead>
                      <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground w-48">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-border/50">
                    {filteredRoles.map((role) => (
                      <RoleRow key={role.id} role={role} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </Card>

        {/* Mobile Results Count */}
        <div className="block sm:hidden text-sm text-muted-foreground text-center py-2">
          {loading
            ? 'Loading…'
            : filteredRoles.length === 1
            ? '1 role found'
            : filteredRoles.length === 0
            ? 'No roles found'
            : `${filteredRoles.length} roles found`}
        </div>

        {/* Create Dialog */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-lg sm:max-w-md">
            <DialogHeader className="space-y-1.5">
              <DialogTitle className="text-lg">Create Custom Role</DialogTitle>
              <p className="text-sm text-muted-foreground">Define a new role with custom permissions</p>
            </DialogHeader>
            <form onSubmit={handleCreateSubmit} className="space-y-4 p-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm">Role Code <span className="text-destructive">*</span></Label>
                <Input
                  id="code"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') })}
                  placeholder="CUSTOM_ROLE"
                  maxLength={50}
                  className="text-sm"
                  required
                  aria-required="true"
                />
                <p className="text-xs text-muted-foreground">Uppercase with underscores only (e.g., BRANCH_ADMIN)</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm">Role Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Branch Administrator"
                  className="text-sm"
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm">Description</Label>
                <Input
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Role description"
                  className="text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sort_order" className="text-sm">Sort Order</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={formData.sort_order || 100}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 100 })}
                    className="text-sm"
                    min={0}
                    max={999}
                  />
                </div>
              </div>
              <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3 p-4 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}
                  onClick={() => setCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Role
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingRole} onOpenChange={open => !open && setEditingRole(null)}>
          <DialogContent className="max-w-lg sm:max-w-md">
            <DialogHeader className="space-y-1.5">
              <DialogTitle className="text-lg">Edit Role</DialogTitle>
              <p className="text-sm text-muted-foreground">Modify role details and settings</p>
            </DialogHeader>
            <form onSubmit={handleUpdateSubmit} className="space-y-4 p-4 pt-0">
              <div className="space-y-2">
                <Label className="text-sm">Role Code</Label>
                <Input value={editingRole?.code || ''} disabled className="bg-muted text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm">Role Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-sm"
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm">Description</Label>
                <Input
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Role description"
                  className="text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="is_active" className="text-sm">Status</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={formData.is_active ?? true}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <Label htmlFor="is_active" className="mb-0 cursor-pointer text-sm">Active</Label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sort_order" className="text-sm">Sort Order</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={formData.sort_order || 100}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 100 })}
                    className="text-sm"
                    min={0}
                    max={999}
                  />
                </div>
              </div>
              <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3 p-4 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}
                  onClick={() => setEditingRole(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}>
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Clone Dialog */}
        <Dialog open={!!cloningRole} onOpenChange={open => !open && setCloningRole(null)}>
          <DialogContent className="max-w-lg sm:max-w-md">
            <DialogHeader className="space-y-1.5">
              <DialogTitle className="text-lg">Clone Role</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Create a new role based on <strong>{cloningRole?.name}</strong> with copied permissions.
              </p>
            </DialogHeader>
            <form
              onSubmit={(e) => { e.preventDefault(); if (cloningRole) handleClone(cloningRole.id, formData.code || '', formData.name || ''); }}
              className="space-y-4 p-4 pt-0"
            >
              <div className="space-y-2">
                <Label htmlFor="clone_code" className="text-sm">New Role Code <span className="text-destructive">*</span></Label>
                <Input
                  id="clone_code"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') })}
                  placeholder="NEW_ROLE"
                  maxLength={50}
                  className="text-sm"
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clone_name" className="text-sm">New Role Name <span className="text-destructive">*</span></Label>
                <Input
                  id="clone_name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="New Role Name"
                  className="text-sm"
                  required
                  aria-required="true"
                />
              </div>
              <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3 p-4 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}
                  onClick={() => setCloningRole(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" className={cn(TOUCH_TARGET, 'w-full sm:w-auto')}>
                  <Copy className="h-4 w-4 mr-2" />
                  Clone Role
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Toaster position="bottom-right" toastOptions={{ className: 'text-sm' }} />
      </div>
    </TooltipProvider>
  );
}

import Link from 'next/link';

export default RoleManagementPage;