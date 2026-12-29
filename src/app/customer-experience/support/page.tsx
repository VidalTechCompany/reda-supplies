import { SupportForm } from "./form";

export const metadata = { title: "Get Customer Support" };

export default function SupportPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Get Customer Support</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Send us a support request. You will get a tracking token to follow it up.
        </p>
      </div>
      <SupportForm />
    </div>
  );
}
