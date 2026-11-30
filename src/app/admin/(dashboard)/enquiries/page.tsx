import { getAdminEnquiries, getAdminProfiles } from "@/lib/admin/data";
import { EnquiriesManager } from "@/components/admin/enquiries-manager";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiriesPage() {
  const [enquiries, profiles] = await Promise.all([getAdminEnquiries(), getAdminProfiles()]);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Enquiries</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Call, WhatsApp, assign and follow up on customer requests.
        </p>
      </div>
      <EnquiriesManager enquiries={enquiries} profiles={profiles} />
    </div>
  );
}