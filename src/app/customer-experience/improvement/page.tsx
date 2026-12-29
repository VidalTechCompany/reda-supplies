import { ImprovementForm } from "./form";

export const metadata = { title: "Suggest an Improvement" };

export default function ImprovementPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Suggest an Improvement</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us how we can do better.
        </p>
      </div>
      <ImprovementForm />
    </div>
  );
}
