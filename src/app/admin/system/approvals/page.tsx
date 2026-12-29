'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Filter,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  Eye,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface ApprovalRequest {
  id: string;
  reference: string;
  request_type: string;
  requested_action: string;
  requesting_user_id: string;
  requesting_user_name: string;
  affected_user_id: string | null;
  affected_user_name: string | null;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'cancelled';
  required_approvals: number;
  received_approvals: number;
  created_at: string;
  updated_at: string;
}

const STATUS_BADGES: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: 'Pending', variant: 'secondary' },
  approved: { label: 'Approved', variant: 'default' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  expired: { label: 'Expired', variant: 'outline' },
  cancelled: { label: 'Cancelled', variant: 'outline' },
};

export function ApprovalsPage() {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewComment, setReviewComment] = useState('');

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/admin/system/approvals');
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch approvals:', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequests();
  }, []);

  const handleReview = (request: ApprovalRequest, action: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setReviewAction(action);
    setReviewComment('');
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedRequest) return;

    try {
      const res = await fetch(`/api/admin/system/approvals/${selectedRequest.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: reviewAction,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Request ${reviewAction}d successfully!`);
        setReviewDialogOpen(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequests();
      } else {
        toast.error(data.error || 'Failed to process review');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = req.reference.toLowerCase().includes(search.toLowerCase()) ||
      req.requesting_user_name.toLowerCase().includes(search.toLowerCase()) ||
      req.reason.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || req.status === statusFilter;
    const matchesType = !typeFilter || req.request_type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const config = STATUS_BADGES[status] || { label: status, variant: 'outline' as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Approval Workflows</h1>
          <p className="text-muted-foreground">
            Review and process approval requests requiring executive authorization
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
                placeholder="Search approvals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="super_admin_appointment">Super Admin Appointment</SelectItem>
                <SelectItem value="director_appointment">Director Appointment</SelectItem>
                <SelectItem value="financial_permission_change">Financial Permission Change</SelectItem>
                <SelectItem value="paybill_config_change">PayBill Config Change</SelectItem>
                <SelectItem value="high_value_refund">High Value Refund</SelectItem>
                <SelectItem value="security_policy_change">Security Policy Change</SelectItem>
                <SelectItem value="price_approval">Price Approval</SelectItem>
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
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Affected User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="w-24">Approvals</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-40">Created</TableHead>
                    <TableHead className="w-32">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No approval requests found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-mono text-sm">{req.reference}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{req.request_type.replace('_', ' ')}</Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{req.requesting_user_name}</p>
                            <p className="text-sm text-muted-foreground">{req.requesting_user_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {req.affected_user_name ? (
                            <p className="font-medium">{req.affected_user_name}</p>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{req.requested_action}</TableCell>
                        <TableCell className="text-center font-mono">
                          {req.received_approvals} / {req.required_approvals}
                        </TableCell>
                        <TableCell>{getStatusBadge(req.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(req.created_at)}</TableCell>
                        <TableCell>
                          {req.status === 'pending' && (
                            <div className="flex gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleReview(req, 'approve')}
                              >
                                <CheckCircle className="h-3.5 w-3.5 mr-1 text-green-600" />
                                Approve
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive"
                                onClick={() => handleReview(req, 'reject')}
                              >
                                <XCircle className="h-3.5 w-3.5 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                          {req.status !== 'pending' && (
                            <Button variant="ghost" size="sm" asChild>
                              <a href={`/admin/system/approvals/${req.id}`}>
                                <Eye className="h-3.5 w-3.5" />
                              </a>
                            </Button>
                          )}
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

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Approval Request</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitReview(); }} className="space-y-4 p-4">
            {selectedRequest && (
              <div className="space-y-2">
                <p className="font-medium">Reference: {selectedRequest.reference}</p>
                <p className="text-sm text-muted-foreground">{selectedRequest.request_type}</p>
                <p className="text-sm">{selectedRequest.requested_action}</p>
                <p className="text-sm text-muted-foreground">Requested by: {selectedRequest.requesting_user_name}</p>
                <p className="text-sm">Required approvals: {selectedRequest.received_approvals} / {selectedRequest.required_approvals}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Action</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="action"
                    value="approve"
                    checked={reviewAction === 'approve'}
                    onChange={() => setReviewAction('approve')}
                  />
                  <span className="text-green-600">Approve</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="action"
                    value="reject"
                    checked={reviewAction === 'reject'}
                    onChange={() => setReviewAction('reject')}
                  />
                  <span className="text-red-600">Reject</span>
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="review_comment">Comment (Required for Rejection)</Label>
              <Textarea
                id="review_comment"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Enter your comment..."
                required={reviewAction === 'reject'}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setReviewDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={reviewAction === 'reject' ? 'destructive' : 'default'}
              >
                {reviewAction === 'approve' ? 'Approve' : 'Reject'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}

import { Toaster } from 'sonner';

export default ApprovalsPage;