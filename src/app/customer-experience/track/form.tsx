"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupportTicket } from "@/app/actions/customer-experience";

const trackSchema = z.object({
  token: z.string().trim().min(4, "Enter the tracking token"),
});

type FormValues = z.infer<typeof trackSchema>;

type SupportTicket = {
  reference: string;
  subject: string;
  status: string;
  description: string | null;
  created_at: string;
};

export function TrackForm() {
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(trackSchema),
    defaultValues: { token: "" },
  });

  const { errors } = form.formState;

  const send = (values: FormValues) => {
    startTransition(async () => {
      const result = await getSupportTicket(values.token);
      if (result) {
        setTicket(result as unknown as SupportTicket);
        setNotFound(false);
      } else {
        setTicket(null);
        setNotFound(true);
      }
    });
  };

  const onSubmit = form.handleSubmit(send);

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="token">Tracking token</Label>
        <Input
          id="token"
          {...form.register("token")}
          placeholder="TRK-..."
          aria-invalid={!!errors.token}
          className="h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
        />
        {errors.token && <p className="text-xs text-destructive">{errors.token.message}</p>}
      </div>

      <Button type="submit" size="lg" disabled={isPending} className="btn-shine h-12 w-full rounded-lg text-base shadow-md shadow-primary/20">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Looking up…
          </>
        ) : (
          "Track request"
        )}
      </Button>

      {notFound && (
        <p className="rounded-lg bg-accent px-3 py-2 text-sm text-foreground">
          No request found for that token.
        </p>
      )}

      {ticket && (
        <div className="rounded-xl border border-border/70 bg-card p-4 text-sm">
          <p className="font-medium">{ticket.subject}</p>
          <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between gap-2">
              <dt className="font-medium">Reference</dt>
              <dd className="font-mono">{ticket.reference}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-medium">Status</dt>
              <dd>{ticket.status}</dd>
            </div>
            {ticket.description ? <p>{ticket.description}</p> : null}
            <div className="flex justify-between gap-2">
              <dt className="font-medium">Submitted</dt>
              <dd>{new Date(ticket.created_at).toLocaleString()}</dd>
            </div>
          </dl>
        </div>
      )}
    </form>
  );
}
