import { TrackForm } from "./form";

export const metadata = { title: "Track a Request" };

export default function TrackPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Track a Request</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Look up a support request by its tracking token.
        </p>
      </div>
      <TrackForm />
    </div>
  );
}
