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
import { submitComplaint } from "@/app/actions/customer-experience";
import { complaintSchema, type CustomerExperienceActionState } from "@/lib/customer-experience";
import { IDLE_STATE } from "@/lib/validation";

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

type FormValues = z.infer<typeof complaintSchema>;

const defaultValues: FormValues = {
  email: "",
  subject: "",
  description: "",
};

export function ComplaintForm() {
  const [state, setState] = useState<CustomerExperienceActionState>(IDLE_STATE);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues,
  });

  const { errors } = form.formState;

  const send = (values: FormValues) => {
    startTransition(async () => {
      const result = await submitComplaint(values);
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
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...form.register("email")}
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          className={fieldClass}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          {...form.register("subject")}
          placeholder="Short summary"
          aria-invalid={!!errors.subject}
          className={fieldClass}
        />
        {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          {...form.register("description")}
          placeholder="Tell us what happened (10+ characters)"
          rows={4}
          aria-invalid={!!errors.description}
          className="flex w-full resize-none rounded-lg border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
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
          "Submit complaint"
        )}
      </Button>
    </form>
  );
}
