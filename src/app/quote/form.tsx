"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, CloudOff, Loader2, Lock, Save, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { submitQuotation } from "@/app/actions/quotation";
import { IDLE_STATE, quotationSchema, type ActionState } from "@/lib/validation";
import { useCart } from "@/components/cart-provider";
import { cartToRequestItems, lineKey } from "@/lib/cart";
import { formatKES } from "@/lib/data";
import { usePwa } from "@/components/pwa/pwa-provider";
import { clearEnquiryDraft, getEnquiryDraft, saveEnquiryDraft, type EnquiryDraft } from "@/lib/pwa/drafts";

const TOKEN_KEY = "reda:quote:token";

// Customer fields only — items and the idempotency token are added at submit time
// and validated server-side against the live catalogue.
const formSchema = quotationSchema.omit({ items: true, token: true });
type FormValues = z.infer<typeof formSchema>;

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

function getOrCreateToken(): string {
  try {
    const existing = window.sessionStorage.getItem(TOKEN_KEY);
    if (existing) return existing;
    const token = crypto.randomUUID();
    window.sessionStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return crypto.randomUUID();
  }
}

export function QuoteForm() {
  const router = useRouter();
  const { isOnline } = usePwa();
  const { items, itemCount, subtotal, clearCart, hydrated } = useCart();
  const [state, setState] = useState<ActionState>(IDLE_STATE);
  const [isPending, startTransition] = useTransition();
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState<EnquiryDraft | null>(null);
  const [lastValues, setLastValues] = useState<FormValues | null>(null);
  // Stable idempotency token for this form session (survives retries, not reloads).
  const [token] = useState<string>(() => getOrCreateToken());

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      location: "",
      instructions: "",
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

  const send = (values: FormValues) => {
    setLastValues(values);

    if (!hydrated || items.length === 0) {
      setState({ status: "error", message: "Your cart is empty. Add seedlings before requesting a quote." });
      return;
    }
    if (!isOnline) {
      setState({
        status: "error",
        message:
          "You are offline, so your request has NOT been sent. Your cart is saved on this device — reconnect and retry.",
      });
      return;
    }

    const payload = {
      ...values,
      items: cartToRequestItems(items),
      token,
    };

    startTransition(async () => {
      const result = await submitQuotation(payload);
      setState(result);
      if (result.status === "success") {
        form.reset();
        void clearEnquiryDraft("quote");
        setDraft(null);
        clearCart();
        try {
          window.sessionStorage.removeItem(TOKEN_KEY);
        } catch {
          /* ignore */
        }
        router.push(`/quote/success?ref=${encodeURIComponent(result.reference ?? "")}`);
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

  if (hydrated && itemCount === 0 && state.status !== "success") {
    return (
      <div className="rounded-2xl border border-dashed border-border py-14 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-reda-soft text-reda-primary">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <p className="mt-3 font-semibold">Your cart is empty</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Add seedlings to your cart, then come back to request a quotation.
        </p>
        <Button asChild className="mt-4">
          <Link href="/products">Browse seedlings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-gradient-card p-4 shadow-leaf sm:p-7">
      <h2 className="section-heading text-xl font-bold sm:text-2xl">Request a quotation</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Share your details and our team will confirm availability and pricing within 24 hours.
      </p>

      <div className="mt-4 rounded-xl border border-border/70 bg-background p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Your selection ({itemCount} item{itemCount !== 1 ? "s" : ""})
          </p>
          <Link href="/cart" className="text-xs font-semibold text-reda-growth">
            Edit cart
          </Link>
        </div>
        <ul className="mt-2 space-y-1">
          {items.map((item) => (
            <li key={lineKey(item.id, item.variant)} className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate">
                {item.quantity} × {item.name}
                {item.variant !== "Standard" ? ` (${item.variant})` : ""}
              </span>
              <span className="shrink-0 font-medium">{formatKES(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
          <span>Indicative total</span>
          <span>{formatKES(subtotal)}</span>
        </div>
      </div>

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
            <Label htmlFor="location">Location / delivery town or county</Label>
            <Input id="location" autoComplete="address-level1" {...form.register("location")} placeholder="e.g. Nakuru" aria-invalid={!!errors.location} className={fieldClass} />
            {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="instructions">
            Additional instructions <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <textarea
            id="instructions"
            {...form.register("instructions")}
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
          <Button type="submit" size="lg" disabled={isPending || !isOnline} className="h-12 w-full text-base">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Send quotation request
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

        {consent && state.status !== "success" && (
          <Button type="button" variant="ghost" size="sm" onClick={handleSaveDraft} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            Save draft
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