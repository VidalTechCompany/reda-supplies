import { FeedbackForm } from "./form";

export const metadata = { title: "Give Feedback" };

export default function FeedbackPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Give Feedback</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rate us or tell us what is working and what is not. Anonymous feedback is allowed.
        </p>
      </div>
      <FeedbackForm />
    </div>
  );
}
