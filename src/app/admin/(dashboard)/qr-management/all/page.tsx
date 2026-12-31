"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const rows = [
  { name: "Reception QR", ref: "REDA-A1B2C3D4", dest: "Customer Feedback", branch: "HQ", scans: 124, status: "Active" },
  { name: "Nursery QR", ref: "REDA-E5F6G7H8", dest: "Tree Nursery Customer Care", branch: "Nursery", scans: 58, status: "Active" },
];

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">All QR Codes</h1>
      <Card>
        <CardHeader><CardTitle>QR Codes</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left"><th className="py-2">Name</th><th>Ref</th><th>Destination</th><th>Branch</th><th>Scans</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map(r=>(
                  <tr key={r.ref} className="border-b">
                    <td className="py-2">{r.name}</td><td>{r.ref}</td><td>{r.dest}</td><td>{r.branch}</td><td>{r.scans}</td><td>{r.status}</td>
                    <td className="space-x-1"><button className="text-primary">View</button><button className="text-primary">Edit</button><button className="text-primary">Download</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
