"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, CloudOff, Loader2, Lock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { submitQuote } from "@/app/actions/quote";
import { IDLE_STATE, type ActionState } from "@/lib/validation";
import { usePwa } from "@/components/pwa/pwa-provider";
import { clearEnquiryDraft, getEnquiryDraft, saveEnquiryDraft, type EnquiryDraft } from "@/lib/pwa/drafts";

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]),
  county: z.string().trim().min(2, "Enter your county").max(80),
  products: z.string().trim().min(2, "Tell us which seedlings you need").max(500),
  quantity: z.string().trim().max(40),
  timeline: z.string().trim().max(80),
  message: z.string().trim().max(2000),
  company: z.string().max(0),
});

type FormValues = z.infer<typeof schema>;

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

export function QuoteForm() {
  const { isOnline } = usePwa();
  const searchParams = useSearchParams();
  const presetItems = searchParams.get("items") ?? "";
  const [state, setState] = useState<ActionState>(IDLE_STATE);
  const [isPending, startTransition] = useTransition();
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState<EnquiryDraft | null>(null);
  const [lastValues, setLastValues] = useState<FormValues | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      county: "",
      products: presetItems,
      quantity: "",
      timeline: "",
      message: "",
      company: "",
    },
  });

  const { errors } = form.formState;

  useEffect(() => {
    let active = true;
    getEnquiryDraft("quote").then((stored) => {
      if (active) setDraft(stored);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (presetItems) form.setValue("products", presetItems);
  }, [presetItems, form]);

  const send = (values: FormValues) => {
    setLastValues(values);
    if (!isOnline) {
      setState({
        status: "error",
        message:
          "You are offline, so your request has NOT been sent. Keep this page open and retry when you have signal.",
      });
      return;
    }

    startTransition(async () => {
      const result = await submitQuote(values);
      setState(result);
      if (result.status === "success") {
        form.reset();
        void clearEnquiryDraft("quote");
        setDraft(null);
        toast.success("Quote request sent", { description: result.message });
      } else {
        toast.error("Request not sent", { description: result.message });
      }
    });
  };

  const onSubmit = form.handleSubmit(send);

  const handleSaveDraft = async () => {
    const values = form.getValues();
    const saved = await saveEnquiryDraft({ kind: "quote", values: values as unknown as Record<string, string> });
    if (saved) {
      setDraft({ id: "quote", kind: "quote", savedAt: Date.now(), values: values as unknown as Record<string, string> });
      toast.success("Draft saved on this device");
    } else {
      toast.error("This browser blocked local draft storage.");
    }
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-gradient-card p-4 shadow-leaf sm:p-7">
      <h2 className="section-heading text-xl font-bold sm:text-2xl">Request a quote</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Share your requirements and our team will send pricing and availability within 24 hours.
      </p>

      {draft && (
        <div className="mt-4 rounded-xl border border-reda-accent/40 bg-reda-soft p-3 text-sm">
          <p className="font-semibold text-reda-primary">You have an unsent draft</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Saved on this device on {new Date(draft.savedAt).toLocaleString()}. It has not been sent.
          </p>
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                form.reset({ ...form.getValues(), ...(draft.values as Partial<FormValues>) });
                setDraft(null);
              }}
            >
              Restore
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={async () => {
                await clearEnquiryDraft("quote");
                setDraft(null);
              }}
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" autoComplete="name" {...form.register("fullName")} aria-invalid={!!errors.fullName} className={fieldClass} />
            {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" {...form.register("phone")} placeholder="+254 7XX XXX XXX" aria-invalid={!!errors.phone} className={fieldClass} />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="email">
              Email <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="email" type="email" inputMode="email" autoComplete="email" {...form.register("email")} aria-invalid={!!errors.email} className={fieldClass} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="county">County / delivery location</Label>
            <Input id="county" autoComplete="address-level1" {...form.register("county")} placeholder="e.g. Nakuru" aria-invalid={!!errors.county} className={fieldClass} />
            {errors.county && <p className="text-xs text-destructive">{errors.county.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="products">Which seedlings do you need?</Label>
          <textarea
            id="products"
            {...form.register("products")}
            rows={3}
            placeholder="e.g. 500 Hass avocado, 200 macadamia, 100 cypress"
            aria-invalid={!!errors.products}
            className="flex w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
          />
          {errors.products && <p className="text-xs text-destructive">{errors.products.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="quantity">Estimated quantity</Label>
            <Input id="quantity" inputMode="numeric" {...form.register("quantity")} placeholder="e.g. 1,000" className={fieldClass} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="timeline">When do you need them?</Label>
            <Input id="timeline" {...form.register("timeline")} placeholder="e.g. Before long rains" className={fieldClass} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="message">
            Additional details <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <textarea
            id="message"
            {...form.register("message")}
            rows={3}
            placeholder="Project details, site conditions, or anything else we should know"
            className="flex w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
          />
        </div>

        <div className="hidden" aria-hidden="true">
          <Label htmlFor="company">Company</Label>
          <Input id="company" tabIndex={-1} autoComplete="off" {...form.register("company")} />
        </div>

        {state.status !== "idle" && (
          <div
            role="status"
            aria-live="polite"
            className={
              state.status === "success"
                ? "flex items-start gap-2 rounded-xl border border-reda-growth/30 bg-reda-soft p-3 text-sm text-reda-primary"
                : "flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            }
          >
            {state.status === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CloudOff className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p>{state.message}</p>
              {state.reference && <p className="mt-1 font-mono text-xs text-muted-foreground">Reference: {state.reference}</p>}
            </div>
          </div>
        )}

        {!isOnline && (
          <p className="rounded-lg bg-reda-soft px-3 py-2 text-xs text-reda-charcoal">
            You are offline. Your request has not been sent and will not be marked as sent.
          </p>
        )}

        <div className="flex flex-col gap-2">
          <Button type="submit" size="lg" disabled={isPending} className="h-12 w-full text-base">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Send quote request
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
          {!isOnline && lastValues === null && (
            <Button type="button" variant="outline" size="lg" onClick={handleSaveDraft} className="w-full">
              <Save className="mr-2 h-4 w-4" />
              Save draft on this device
            </Button>
          )}
          {!isOnline && lastValues !== null && (
            <Button type="button" variant="outline" size="lg" onClick={() => send(lastValues ?? form.getValues())} className="w-full">
              Retry sending when online
            </Button>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-input text-reda-primary focus:ring-reda-growth"
          />
          <span>Save a copy of this request on this device so I can finish it later.</span>
        </label>

        {consent && isOnline && state.status !== "success" && (
          <Button type="button" variant="ghost" size="sm" onClick={handleSaveDraft} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            Save draft anyway
          </Button>
        )}

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Lock className="h-3 w-3" />
          Your details stay private. No spam, ever.
        </p>
      </form>
    </div>
  );
}