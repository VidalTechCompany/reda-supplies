'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import {
  Search,
  Filter,
  Download,
  Loader2,
  AlertCircle,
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

interface AuditLog {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entity_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 50;

  const fetchLogs = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        search,
        action: actionFilter,
        entity: entityFilter,
      });
      const res = await fetch(`/api/admin/system/audit-logs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
        setTotalPages(data.totalPages);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLogs();
  }, [page, search, actionFilter, entityFilter]);

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({
        search,
        action: actionFilter,
        entity: entityFilter,
      });
      const res = await fetch(`/api/admin/system/audit-logs/export?${params}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('Audit logs exported successfully!');
      } else {
        toast.error('Failed to export audit logs');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDetails = (details: Record<string, unknown>) => {
    try {
      return JSON.stringify(details, null, 2);
    } catch {
      return 'Invalid JSON';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
          <p className="text-muted-foreground">
            System activity audit trail - append only, tamper-evident
          </p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search actor, action, entity..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Actions</SelectItem>
                <SelectItem value="staff_invite">Staff Invite</SelectItem>
                <SelectItem value="profile_update">Profile Update</SelectItem>
                <SelectItem value="role_assign">Role Assign</SelectItem>
                <SelectItem value="role_remove">Role Remove</SelectItem>
                <SelectItem value="branch_assign">Branch Assign</SelectItem>
                <SelectItem value="branch_remove">Branch Remove</SelectItem>
                <SelectItem value="division_assign">Division Assign</SelectItem>
                <SelectItem value="division_remove">Division Remove</SelectItem>
                <SelectItem value="permission_override">Permission Override</SelectItem>
                <SelectItem value="user_suspend">User Suspend</SelectItem>
                <SelectItem value="user_activate">User Activate</SelectItem>
                <SelectItem value="sessions_revoke">Sessions Revoke</SelectItem>
                <SelectItem value="branch_create">Branch Create</SelectItem>
                <SelectItem value="branch_update">Branch Update</SelectItem>
                <SelectItem value="branch_deactivate">Branch Deactivate</SelectItem>
                <SelectItem value="role_create">Role Create</SelectItem>
                <SelectItem value="role_update">Role Update</SelectItem>
                <SelectItem value="role_deactivate">Role Deactivate</SelectItem>
                <SelectItem value="role_permissions_update">Role Permissions Update</SelectItem>
                <SelectItem value="template_create">Template Create</SelectItem>
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={(v) => { setEntityFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Entity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Entities</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="user_role">User Role</SelectItem>
                <SelectItem value="user_branch">User Branch</SelectItem>
                <SelectItem value="user_division">User Division</SelectItem>
                <SelectItem value="user_permission">User Permission</SelectItem>
                <SelectItem value="branch">Branch</SelectItem>
                <SelectItem value="role">Role</SelectItem>
                <SelectItem value="role_template">Role Template</SelectItem>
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
                      <TableHead className="w-36">Timestamp</TableHead>
                      <TableHead className="w-32">Actor</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead className="w-32">Entity</TableHead>
                      <TableHead className="w-36">Entity ID</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No audit logs found
                        </TableCell>
                      </TableRow>
                    ) : (
                      logs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm font-mono whitespace-nowrap">
                            {formatDate(log.created_at)}
                          </TableCell>
                          <TableCell className="text-sm">{log.actor || 'System'}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{log.action.replace('_', ' ')}</Badge>
                          </TableCell>
                          <TableCell className="text-sm font-mono">{log.entity}</TableCell>
                          <TableCell className="text-sm font-mono">{log.entity_id}</TableCell>
                          <TableCell className="max-w-md">
                            <pre className="text-xs text-muted-foreground max-h-16 overflow-auto font-mono">
                              {formatDetails(log.details)}
                            </pre>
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

export default AuditLogsPage;