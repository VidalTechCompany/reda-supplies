'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast, Toaster } from 'sonner';
import {
  UserPlus,
  Mail,
  Phone,
  Building2,
  Shield,
  Briefcase,
  Calendar,
  Loader2,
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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

interface FormData {
  full_name: string;
  employee_number: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  primary_role: string;
  additional_roles: string[];
  primary_branch_id: string;
  additional_branch_ids: string[];
  division_ids: string[];
  account_status: string;
  access_start_date: string;
  access_expiry_date: string;
}

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Administrator', description: 'Delegated operational admin' },
  { value: 'MANAGER', label: 'Manager', description: 'Departmental manager with branch/division scope' },
  { value: 'DIGITAL_MARKETER', label: 'Digital Marketer', description: 'Content and marketing operations' },
  { value: 'CAMERAMAN', label: 'Cameraman / Media Officer', description: 'Media capture and management' },
  { value: 'SALES_REP', label: 'Sales Representative', description: 'Customer-facing sales operations' },
  { value: 'CUSTOMER_CARE', label: 'Customer Care', description: 'Customer support and complaint handling' },
  { value: 'FINANCE_OFFICER', label: 'Finance Officer', description: 'Payment verification and financial operations' },
];

const STATUS_OPTIONS = [
  { value: 'pending_invitation', label: 'Pending Invitation' },
  { value: 'active', label: 'Active (immediate)' },
];

const DIVISION_OPTIONS = [
  { value: 'TREE_NURSERY', label: 'Tree Nursery' },
  { value: 'SEEDLINGS', label: 'Seedlings' },
  { value: 'FARM_INPUTS', label: 'Farm Inputs' },
];

interface SectionProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

const Section = ({ title, icon: Icon, children }: SectionProps) => (
  <Card className="mb-6">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export function StaffInvitationForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [formData, setFormData] = useState<FormData>({
    full_name: '',
    employee_number: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    primary_role: '',
    additional_roles: [],
    primary_branch_id: '',
    additional_branch_ids: [],
    division_ids: [],
    account_status: 'pending_invitation',
    access_start_date: new Date().toISOString().split('T')[0],
    access_expiry_date: '',
  });

  const fetchBranches = async () => {
    try {
      const res = await fetch('/api/admin/system/branches/active');
      if (res.ok) {
        const data = await res.json();
        setBranches(data.branches || []);
      }
    } catch (error) {
      console.error('Failed to fetch branches:', error);
    }
  };

  // Fetch branches on mount
  // useEffect(() => { fetchBranches(); }, []);

  const handleChange = (field: keyof FormData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRoleChange = (role: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      additional_roles: checked
        ? [...prev.additional_roles, role]
        : prev.additional_roles.filter(r => r !== role),
    }));
  };

  const handleBranchChange = (branchId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      additional_branch_ids: checked
        ? [...prev.additional_branch_ids, branchId]
        : prev.additional_branch_ids.filter(b => b !== branchId),
    }));
  };

  const handleDivisionChange = (divisionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      division_ids: checked
        ? [...prev.division_ids, divisionId]
        : prev.division_ids.filter(d => d !== divisionId),
    }));
  };

  const validateForm = () => {
    const errors: string[] = [];
    if (!formData.full_name.trim()) errors.push('Full name is required');
    if (!formData.email.trim()) errors.push('Email is required');
    if (!formData.primary_role) errors.push('Primary role is required');
    if (!formData.primary_branch_id) errors.push('Primary branch is required');
    if (!formData.department.trim()) errors.push('Department is required');
    if (!formData.position.trim()) errors.push('Position is required');
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (errors.length > 0) {
      toast.error(errors.join(', '));
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(v => formDataToSend.append(key, v));
        } else {
          formDataToSend.append(key, value);
        }
      });

      const res = await fetch('/api/admin/system/users/invite', {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success('Staff invitation sent successfully!');
        setFormData({
          full_name: '',
          employee_number: '',
          email: '',
          phone: '',
          department: '',
          position: '',
          primary_role: '',
          additional_roles: [],
          primary_branch_id: '',
          additional_branch_ids: [],
          division_ids: [],
          account_status: 'pending_invitation',
          access_start_date: new Date().toISOString().split('T')[0],
          access_expiry_date: '',
        });
        router.push('/admin/system/user-management');
      } else {
        toast.error(data.error || 'Failed to send invitation');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Invite Staff Member</h1>
          <p className="text-muted-foreground">
            Send a secure invitation for a new employee to join the platform
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
      </div>

      <Section title="Personal Information" icon={UserPlus}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name *</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => handleChange('full_name', e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employee_number">Employee Number</Label>
            <Input
              id="employee_number"
              value={formData.employee_number}
              onChange={(e) => handleChange('employee_number', e.target.value)}
              placeholder="EMP-001"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Work Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="john.doe@redasupplies.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+254 7XX XXX XXX"
            />
          </div>
        </div>
      </Section>

      <Section title="Employment Details" icon={Briefcase}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="Sales, Marketing, Finance, Operations..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">Job Position *</Label>
            <Input
              id="position"
              value={formData.position}
              onChange={(e) => handleChange('position', e.target.value)}
              placeholder="Sales Manager, Marketing Officer..."
            />
          </div>
        </div>
      </Section>

      <Section title="Role Assignment" icon={Shield}>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Primary Role *</Label>
            <Select
              value={formData.primary_role}
              onValueChange={(value) => handleChange('primary_role', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select primary role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    <div className="flex flex-col">
                      <span>{role.label}</span>
                      <span className="text-xs text-muted-foreground">{role.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Additional Roles</Label>
            <div className="flex flex-wrap gap-2">
              {ROLE_OPTIONS.map((role) => (
                <label
                  key={role.value}
                  className="flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer"
                >
                  <Checkbox
                    checked={formData.additional_roles.includes(role.value)}
                    onCheckedChange={(checked) => handleRoleChange(role.value, checked as boolean)}
                  />
                  <span className="text-sm">{role.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Branch Assignment" icon={Building2}>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Primary Branch *</Label>
            <Select
              value={formData.primary_branch_id}
              onValueChange={(value) => handleChange('primary_branch_id', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select primary branch" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Additional Branches</Label>
            <div className="flex flex-wrap gap-2">
              {branches.map((branch) => (
                <label
                  key={branch.id}
                  className="flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer"
                >
                  <Checkbox
                    checked={formData.additional_branch_ids.includes(branch.id)}
                    onCheckedChange={(checked) => handleBranchChange(branch.id, checked as boolean)}
                  />
                  <span className="text-sm">{branch.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Division Assignment" icon={Building2}>
        <div className="space-y-2">
          <Label>Business Divisions</Label>
          <div className="flex flex-wrap gap-2">
            {DIVISION_OPTIONS.map((division) => (
              <label
                key={division.value}
                className="flex items-center gap-2 rounded border p-2 hover:bg-muted cursor-pointer"
              >
                <Checkbox
                  checked={formData.division_ids.includes(division.value)}
                  onCheckedChange={(checked) => handleDivisionChange(division.value, checked as boolean)}
                />
                <span className="text-sm">{division.label}</span>
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Assign divisions relevant to this employee&apos;s responsibilities.
            A Tree Nursery Manager should only have Tree Nursery division access unless explicitly assigned others.
          </p>
        </div>
      </Section>

      <Section title="Access Dates" icon={Calendar}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="account_status">Initial Status</Label>
            <Select
              value={formData.account_status}
              onValueChange={(value) => handleChange('account_status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="access_start_date">Access Start Date *</Label>
            <Input
              id="access_start_date"
              type="date"
              value={formData.access_start_date}
              onChange={(e) => handleChange('access_start_date', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="access_expiry_date">Access Expiry Date (Optional)</Label>
            <Input
              id="access_expiry_date"
              type="date"
              value={formData.access_expiry_date}
              onChange={(e) => handleChange('access_expiry_date', e.target.value)}
            />
          </div>
        </div>
      </Section>

      <div className="flex gap-4 pt-4 border-t">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Sending Invitation...
            </>
          ) : (
            <>
              <Mail className="h-4 w-4 mr-2" />
              Send Invitation
            </>
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      <Toaster />
    </form>
  );
}

export default StaffInvitationForm;