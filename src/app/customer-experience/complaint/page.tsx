import { ComplaintForm } from "./form";

export const metadata = { title: "Submit a Complaint" };

export default function ComplaintPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Submit a Complaint</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          File a complaint. This does not require an account.
        </p>
      </div>
      <ComplaintForm />
    </div>
  );
}
