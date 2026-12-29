import Link from "next/link";

export const metadata = { title: "Customer Experience" };

export default function CustomerExperiencePage() {
  const sections = [
    { href: "/customer-experience/support", label: "Get Customer Support", description: "Send us a support request and get a tracking token." },
    { href: "/customer-experience/complaint", label: "Submit a Complaint", description: "File a complaint about products, services or delivery." },
    { href: "/customer-experience/feedback", label: "Give Feedback", description: "Rate us or tell us what is working and what is not." },
    { href: "/customer-experience/improvement", label: "Suggest an Improvement", description: "Tell us how we can do better." },
    { href: "/customer-experience/track", label: "Track a Request", description: "Look up a support request by its tracking token." },
    { href: "/customer-experience/guidelines", label: "Browse Customer Guidelines", description: "Read the published guidelines." },
    { href: "/customer-experience/guidelines", label: "View FAQs", description: "Read frequently asked questions." },
  ];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customer Experience</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Get support, file a complaint, share feedback or suggest an improvement. Submitting a complaint
          or feedback does not require an account.
        </p>
      </div>
      <ul className="space-y-2">
        {sections.map((section) => (
          <li key={section.href} className="rounded-md border border-border bg-card p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">{section.label}</p>
              <Link href={section.href} className="text-xs font-medium text-primary underline underline-offset-2">
                Open
              </Link>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{section.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
