"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { submitImprovement } from "@/app/actions/customer-experience";
import { improvementSchema, type CustomerExperienceActionState } from "@/lib/customer-experience";
import { IDLE_STATE } from "@/lib/validation";

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

type FormValues = z.infer<typeof improvementSchema>;

const defaultValues: FormValues = {
  title: "",
  problemStatement: "",
  proposedAction: "",
};

export function ImprovementForm() {
  const [state, setState] = useState<CustomerExperienceActionState>(IDLE_STATE);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(improvementSchema),
    defaultValues,
  });

  const { errors } = form.formState;

  const send = (values: FormValues) => {
    startTransition(async () => {
      const result = await submitImprovement(values);
      setState(result);
      if (result.status === "success") {
        toast.success(result.message);
        form.reset(defaultValues);
      } else {
        toast.error(result.message);
      }
    });
  };

  const onSubmit = form.handleSubmit(send);

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          {...form.register("title")}
          placeholder="Short summary"
          aria-invalid={!!errors.title}
          className={fieldClass}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="problemStatement">Problem statement</Label>
        <textarea
          id="problemStatement"
          {...form.register("problemStatement")}
          placeholder="Describe the problem (required)"
          rows={3}
          aria-invalid={!!errors.problemStatement}
          className="flex w-full resize-none rounded-lg border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.problemStatement && <p className="text-xs text-destructive">{errors.problemStatement.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="proposedAction">Proposed action</Label>
        <textarea
          id="proposedAction"
          {...form.register("proposedAction")}
          placeholder="Describe the proposed action (required)"
          rows={3}
          aria-invalid={!!errors.proposedAction}
          className="flex w-full resize-none rounded-lg border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.proposedAction && <p className="text-xs text-destructive">{errors.proposedAction.message}</p>}
      </div>

      {state.status !== "idle" && (
        <div
          role="status"
          aria-live="polite"
          className={
            state.status === "success"
              ? "flex items-start gap-2 rounded-xl border border-success/30 bg-accent p-3 text-sm text-primary"
              : "flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          }
        >
          <div>
            <p>{state.message}</p>
            {state.reference && (
              <p className="mt-1 text-xs font-mono text-muted-foreground">Reference: {state.reference}</p>
            )}
          </div>
        </div>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="btn-shine h-12 w-full rounded-lg text-base shadow-md shadow-primary/20">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : (
          "Submit improvement"
        )}
      </Button>
    </form>
  );
}
