import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Page() {
  const stats = [
    { label: "Total QR codes", value: "2" },
    { label: "Active", value: "2" },
    { label: "Inactive", value: "0" },
    { label: "Expired", value: "0" },
    { label: "Total scans", value: "182" },
    { label: "Scans today", value: "12" },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">QR Code Management</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(s=>(
          <Card key={s.label}><CardHeader><CardTitle className="text-sm">{s.label}</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{s.value}</p></CardContent></Card>
        ))}
      </div>
    </div>
  );
}
