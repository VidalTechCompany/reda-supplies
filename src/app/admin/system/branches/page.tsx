'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast, Toaster } from 'sonner';
import {
  Plus,
  Search,
  Building2,
  MapPin,
  Phone,
  Mail,
  Users,
  Eye,
  Edit,
  Trash2,
  Loader2,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  X,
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

interface Branch {
  id: string;
  branch_code: string;
  branch_name: string;
  branch_type: string;
  description: string | null;
  physical_address: string | null;
  county: string | null;
  town: string | null;
  telephone: string | null;
  email: string | null;
  manager_id: string | null;
  manager_name: string | null;
  is_head_office: boolean;
  is_active: boolean;
  created_at: string;
  divisions: Array<{ division_id: string; divisions: { code: string; name: string } }>;
  user_count: number;
}

const BRANCH_TYPES = [
  { value: 'HEAD_OFFICE', label: 'Head Office' },
  { value: 'TREE_NURSERY', label: 'Tree Nursery' },
  { value: 'SEEDLINGS', label: 'Seedlings' },
  { value: 'SALES_BRANCH', label: 'Sales Branch' },
  { value: 'WAREHOUSE', label: 'Warehouse' },
  { value: 'DISTRIBUTION_POINT', label: 'Distribution Point' },
  { value: 'OTHER', label: 'Other' },
];

export function BranchManagementPage() {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [formData, setFormData] = useState<Partial<Branch>>({});

  const fetchBranches = async () => {
    try {
      const res = await fetch('/api/admin/system/branches');
      if (res.ok) {
        const data = await res.json();
        setBranches(data.branches || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch branches:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBranches();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formDataToSend.append(key, String(value));
      }
    });

    try {
      const res = await fetch('/api/admin/system/branches', {
        method: 'POST',
        body: formDataToSend,
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Branch created successfully!');
        setCreateDialogOpen(false);
        setFormData({});
        fetchBranches();
      } else {
        toast.error(data.error || 'Failed to create branch');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;
    
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formDataToSend.append(key, String(value));
      }
    });

    try {
      const res = await fetch(`/api/admin/system/branches/${editingBranch.id}`, {
        method: 'PATCH',
        body: formDataToSend,
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Branch updated successfully!');
        setEditingBranch(null);
        setFormData({});
        fetchBranches();
      } else {
        toast.error(data.error || 'Failed to update branch');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const handleDeactivate = async (branchId: string) => {
    if (!confirm('Are you sure you want to deactivate this branch? This will prevent new assignments.')) return;
    
    try {
      const res = await fetch(`/api/admin/system/branches/${branchId}/deactivate`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Branch deactivated successfully!');
        fetchBranches();
      } else {
        toast.error(data.error || 'Failed to deactivate branch');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const openEditDialog = (branch: Branch) => {
    setEditingBranch(branch);
    setFormData({
      branch_name: branch.branch_name,
      branch_type: branch.branch_type,
      description: branch.description,
      physical_address: branch.physical_address,
      county: branch.county,
      town: branch.town,
      telephone: branch.telephone,
      email: branch.email,
      manager_id: branch.manager_id,
      is_active: branch.is_active,
      is_head_office: branch.is_head_office,
    });
  };

  const openCreateDialog = () => {
    setFormData({});
    setCreateDialogOpen(true);
  };

  const filteredBranches = branches.filter(branch => {
    const matchesSearch = branch.branch_name.toLowerCase().includes(search.toLowerCase()) ||
      branch.branch_code.toLowerCase().includes(search.toLowerCase());
    const matchesType = !typeFilter || branch.branch_type === typeFilter;
    const matchesStatus = !statusFilter || (statusFilter === 'active' ? branch.is_active : !branch.is_active);
    return matchesSearch && matchesType && matchesStatus;
  });

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      HEAD_OFFICE: 'bg-purple-100 text-purple-700',
      TREE_NURSERY: 'bg-green-100 text-green-700',
      SEEDLINGS: 'bg-emerald-100 text-emerald-700',
      SALES_BRANCH: 'bg-blue-100 text-blue-700',
      WAREHOUSE: 'bg-orange-100 text-orange-700',
      DISTRIBUTION_POINT: 'bg-indigo-100 text-indigo-700',
      OTHER: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', colors[type] || 'bg-gray-100 text-gray-700')}>
        {type.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Branch Management</h1>
          <p className="text-muted-foreground">
            Create and manage company branches and divisions
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Create Branch
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search branches..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                {BRANCH_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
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
                      <TableHead>Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Manager</TableHead>
                      <TableHead>Divisions</TableHead>
                      <TableHead className="w-24">Users</TableHead>
                      <TableHead className="w-24">Status</TableHead>
                      <TableHead className="w-32">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBranches.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                          No branches found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBranches.map((branch) => (
                        <TableRow key={branch.id}>
                          <TableCell className="font-mono text-sm">{branch.branch_code}</TableCell>
                          <TableCell className="font-medium">{branch.branch_name}</TableCell>
                          <TableCell>{getTypeBadge(branch.branch_type)}</TableCell>
                          <TableCell className="text-sm">
                            {branch.town && branch.county && `${branch.town}, ${branch.county}`}
                            {branch.physical_address && <br />}
                            {branch.physical_address}
                          </TableCell>
                          <TableCell className="text-sm">
                            {branch.manager_name ? (
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-muted-foreground" />
                                {branch.manager_name}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">
                            {branch.divisions.map(d => (
                              <span key={d.division_id} className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs bg-muted">
                                {d.divisions.name}
                              </span>
                            ))}
                          </TableCell>
                          <TableCell className="text-sm font-mono">{branch.user_count}</TableCell>
                          <TableCell>
                            <span className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                              branch.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            )}>
                              {branch.is_head_office && <span className="mr-1">★ </span>}
                              {branch.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Link href={`/admin/system/branches/${branch.id}`}>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(branch)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              {branch.is_active && !branch.is_head_office && (
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeactivate(branch.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Branch</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="branch_code">Branch Code *</Label>
                <Input
                  id="branch_code"
                  value={formData.branch_code || ''}
                  onChange={(e) => setFormData({ ...formData, branch_code: e.target.value.toUpperCase() })}
                  placeholder="BR001"
                  maxLength={10}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch_name">Branch Name *</Label>
                <Input
                  id="branch_name"
                  value={formData.branch_name || ''}
                  onChange={(e) => setFormData({ ...formData, branch_name: e.target.value })}
                  placeholder="Main Branch"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch_type">Branch Type *</Label>
                <Select
                  value={formData.branch_type || ''}
                  onValueChange={(value) => setFormData({ ...formData, branch_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {BRANCH_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="is_head_office">Head Office</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_head_office"
                    checked={formData.is_head_office || false}
                    onChange={(e) => setFormData({ ...formData, is_head_office: e.target.checked })}
                  />
                  <Label htmlFor="is_head_office" className="mb-0 cursor-pointer">
                    Set as Head Office
                  </Label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Branch description"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="physical_address">Physical Address</Label>
                <Input
                  id="physical_address"
                  value={formData.physical_address || ''}
                  onChange={(e) => setFormData({ ...formData, physical_address: e.target.value })}
                  placeholder="123 Main Street"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="town">Town/City</Label>
                <Input
                  id="town"
                  value={formData.town || ''}
                  onChange={(e) => setFormData({ ...formData, town: e.target.value })}
                  placeholder="Nairobi"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="county">County</Label>
                <Input
                  id="county"
                  value={formData.county || ''}
                  onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                  placeholder="Nairobi County"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telephone">Telephone</Label>
                <Input
                  id="telephone"
                  value={formData.telephone || ''}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  placeholder="+254 20 XXX XXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="branch@redasupplies.com"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Plus className="h-4 w-4 mr-2" />
                Create Branch
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingBranch} onOpenChange={open => !open && setEditingBranch(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Branch</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateSubmit} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Branch Code</Label>
                <Input value={editingBranch?.branch_code || ''} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch_name">Branch Name *</Label>
                <Input
                  id="branch_name"
                  value={formData.branch_name || ''}
                  onChange={(e) => setFormData({ ...formData, branch_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch_type">Branch Type</Label>
                <Select
                  value={formData.branch_type || ''}
                  onValueChange={(value) => setFormData({ ...formData, branch_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {BRANCH_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="is_active">Active</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active ?? true}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  <Label htmlFor="is_active" className="mb-0 cursor-pointer">Active</Label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="physical_address">Physical Address</Label>
                <Input
                  id="physical_address"
                  value={formData.physical_address || ''}
                  onChange={(e) => setFormData({ ...formData, physical_address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="town">Town/City</Label>
                <Input
                  id="town"
                  value={formData.town || ''}
                  onChange={(e) => setFormData({ ...formData, town: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="county">County</Label>
                <Input
                  id="county"
                  value={formData.county || ''}
                  onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telephone">Telephone</Label>
                <Input
                  id="telephone"
                  value={formData.telephone || ''}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingBranch(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}

import Link from 'next/link';

export default BranchManagementPage;