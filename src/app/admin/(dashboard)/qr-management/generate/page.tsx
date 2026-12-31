"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const destinations = [
  "Main Customer Experience Centre","Customer Feedback","Submit a Complaint","Customer Support",
  "Customer Guidelines","Frequently Asked Questions","Tree Nursery Customer Care","Seedlings Customer Care",
  "Payment Assistance","Delivery Feedback","Custom approved customer-facing URL",
];

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Generate QR Code</h1>
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div><Label>Name</Label><Input placeholder="QR code name" /></div>
          <div><Label>Reference code</Label><Input placeholder="REDA-XXXXXXXX" /></div>
          <div><Label>Purpose</Label><Input placeholder="Purpose" /></div>
          <div><Label>Destination</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
              <SelectContent>{destinations.map(d=><SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Branch</Label><Input placeholder="Branch" /></div>
          <div><Label>Division</Label><Input placeholder="Division" /></div>
          <div><Label>Location</Label><Input placeholder="Physical placement" /></div>
          <div><Label>Status</Label>
            <Select><SelectTrigger><SelectValue placeholder="active" /></SelectTrigger>
              <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
            </Select>
          </div>
          <div><Label>Starts at</Label><Input type="datetime-local" /></div>
          <div><Label>Expires at</Label><Input type="datetime-local" /></div>
          <div className="md:col-span-2"><Label>Description</Label><Input placeholder="Description" /></div>
        </CardContent>
      </Card>
      <div className="flex gap-2"><Button>Generate</Button><Button variant="outline">Preview destination</Button></div>
    </div>
  );
}
