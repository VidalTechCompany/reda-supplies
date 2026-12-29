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
import { submitFeedback } from "@/app/actions/customer-experience";
import { IDLE_STATE } from "@/lib/validation";
import type { CustomerExperienceActionState } from "@/lib/customer-experience";

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

const formSchema = z.object({
  category: z.string().trim().min(1, "Choose a category").max(80),
  rating: z.string().trim().max(1, "Rating must be 1-5"),
  productOrService: z.string().trim().max(160).optional(),
  description: z.string().trim().max(2000).optional(),
  suggestion: z.string().trim().max(2000).optional(),
  isAnonymous: z.boolean(),
  email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid email address")])
    .optional(),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  category: "",
  rating: "",
  productOrService: undefined,
  description: undefined,
  suggestion: undefined,
  isAnonymous: false,
  email: "",
};

export function FeedbackForm() {
  const [state, setState] = useState<CustomerExperienceActionState>(IDLE_STATE);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const { errors } = form.formState;

  const send = (values: FormValues) => {
    startTransition(async () => {
      const result = await submitFeedback({
        category: values.category,
        rating: values.rating === "" ? null : Number(values.rating),
        productOrService: values.productOrService || null,
        description: values.description || null,
        suggestion: values.suggestion || null,
        isAnonymous: values.isAnonymous,
        email: values.email || undefined,
      });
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
        <Label htmlFor="category">Category</Label>
        <Input
          id="category"
          {...form.register("category")}
          placeholder="e.g. Product"
          aria-invalid={!!errors.category}
          className={fieldClass}
        />
        {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rating">Rating</Label>
        <Input
          id="rating"
          type="number"
          inputMode="numeric"
          {...form.register("rating")}
          placeholder="Optional (1-5)"
          aria-invalid={!!errors.rating}
          className={fieldClass}
        />
        {errors.rating && <p className="text-xs text-destructive">{errors.rating.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="productOrService">
          Product or service <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="productOrService"
          {...form.register("productOrService")}
          placeholder="Optional"
          aria-invalid={!!errors.productOrService}
          className={fieldClass}
        />
        {errors.productOrService && <p className="text-xs text-destructive">{errors.productOrService.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <textarea
          id="description"
          {...form.register("description")}
          placeholder="Optional"
          rows={3}
          aria-invalid={!!errors.description}
          className="flex w-full resize-none rounded-lg border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="suggestion">
          Suggestion <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <textarea
          id="suggestion"
          {...form.register("suggestion")}
          placeholder="Optional"
          rows={3}
          aria-invalid={!!errors.suggestion}
          className="flex w-full resize-none rounded-lg border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.suggestion && <p className="text-xs text-destructive">{errors.suggestion.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">
          Email <span className="font-normal text-muted-foreground">(optional, link feedback to your account)</span>
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...form.register("email")}
          placeholder="Optional"
          aria-invalid={!!errors.email}
          className={fieldClass}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={form.watch("isAnonymous")}
          onChange={(event) => form.setValue("isAnonymous", event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-input text-primary focus:ring-ring"
        />
        <span>Submit anonymously.</span>
      </label>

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
          </div>
        </div>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="btn-shine h-12 w-full rounded-lg text-base shadow-md shadow-primary/20">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          "Send feedback"
        )}
      </Button>
    </form>
  );
}
