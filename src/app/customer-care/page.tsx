import Link from "next/link";

export default function CustomerCarePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Customer Care</h1>
      <p>Call, WhatsApp, or email support. Submit a support request, search FAQs, access guidelines, feedback and complaints, and get payment assistance.</p>
      <p>
        For public forms — support requests, complaints, feedback and improvement suggestions — see the{" "}
        <Link href="/customer-experience" className="text-primary underline underline-offset-2">
          Customer Experience Centre
        </Link>
        .
      </p>
    </div>
  );
}
