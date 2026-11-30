"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  CheckCircle2,
  CloudOff,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { submitEnquiry } from "@/app/actions/enquiries";
import { IDLE_STATE, type ActionState } from "@/lib/validation";
import { usePwa } from "@/components/pwa/pwa-provider";
import { clearEnquiryDraft, getEnquiryDraft, saveEnquiryDraft, type EnquiryDraft } from "@/lib/pwa/drafts";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]),
  product: z.string().trim().max(160),
  quantity: z.string().trim().max(40),
  location: z.string().trim().min(2, "Tell us your town or county").max(120),
  message: z.string().trim().min(10, "Please add a little more detail (10+ characters)").max(2000),
  company: z.string().max(0),
});

type FormValues = z.infer<typeof schema>;

const fieldClass =
  "h-11 rounded-lg border-input bg-background text-base sm:text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

export function ContactForm({
  productName,
  title = "Send us a message",
  description = "Tell us what you need and we’ll reply with a tailored quote.",
}: {
  productName?: string;
  title?: string;
  description?: string;
}) {
  const { isOnline } = usePwa();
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
      product: productName ?? "",
      quantity: "",
      location: "",
      message: "",
      company: "",
    },
  });

  const { errors } = form.formState;

  useEffect(() => {
    let active = true;
    getEnquiryDraft("enquiry").then((stored) => {
      if (active) setDraft(stored);
    });
    return () => {
      active = false;
    };
  }, []);

  const send = (values: FormValues) => {
    setLastValues(values);
    if (!isOnline) {
      setState({
        status: "error",
        message:
          "You are offline, so your enquiry has NOT been sent. Keep this page open and retry when you have signal, or call us directly.",
      });
      return;
    }

    startTransition(async () => {
      const result = await submitEnquiry(values);
      setState(result);
      if (result.status === "success") {
        form.reset({ ...form.getValues(), message: "", quantity: "" });
        void clearEnquiryDraft("enquiry");
        setDraft(null);
        setConsent(false);
        toast.success("Enquiry sent", { description: result.message });
      } else {
        toast.error("Enquiry not sent", { description: result.message });
      }
    });
  };

  const onSubmit = form.handleSubmit(send);

  const handleSaveDraft = async () => {
    const values = form.getValues();
    const saved = await saveEnquiryDraft({
      kind: "enquiry",
      values: values as unknown as Record<string, string>,
    });
    if (saved) {
      setDraft({ id: "enquiry", kind: "enquiry", savedAt: Date.now(), values: values as unknown as Record<string, string> });
      toast.success("Draft saved on this device", {
        description: "It will only be sent when you submit it while online.",
      });
    } else {
      toast.error("This browser blocked local draft storage.");
    }
  };

  const handleRestoreDraft = () => {
    if (!draft) return;
    form.reset({ ...form.getValues(), ...(draft.values as Partial<FormValues>) });
    setDraft(null);
    toast.success("Draft restored");
  };

  const handleDiscardDraft = async () => {
    await clearEnquiryDraft("enquiry");
    setDraft(null);
    toast("Draft discarded");
  };

  const retry = () => {
    const values = lastValues ?? form.getValues();
    send(values);
  };

  const offline = !isOnline;
  const showRetry = offline && state.status === "error" && Boolean(lastValues);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-card p-4 shadow-leaf sm:p-7">
      <div className="leaf-top-right" aria-hidden="true" />

      <div className="relative">
        <div className="mb-5">
          <h2 className="section-heading text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        </div>

        {draft && (
          <div className="mb-4 rounded-xl border border-reda-accent/40 bg-reda-soft p-3 text-sm">
            <p className="font-semibold text-reda-primary">You have an unsent draft</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Saved on this device on {new Date(draft.savedAt).toLocaleString()}. It has not been sent.
            </p>
            <div className="mt-2 flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={handleRestoreDraft}>
                Restore
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={handleDiscardDraft}>
                <Trash2 className="mr-1.5 h-4 w-4" />
                Discard
              </Button>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                autoComplete="name"
                {...form.register("fullName")}
                placeholder="Jane Wanjiku"
                aria-invalid={!!errors.fullName}
                className={fieldClass}
              />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                {...form.register("phone")}
                placeholder="+254 7XX XXX XXX"
                aria-invalid={!!errors.phone}
                className={fieldClass}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">
              Email <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              {...form.register("email")}
              placeholder="jane@example.com"
              aria-invalid={!!errors.email}
              className={fieldClass}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="product">Product</Label>
              <Input
                id="product"
                {...form.register("product")}
                placeholder="e.g. Hass avocado"
                className={fieldClass}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                inputMode="numeric"
                {...form.register("quantity")}
                placeholder="e.g. 100 seedlings"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              autoComplete="address-level2"
              {...form.register("location")}
              placeholder="Town or county"
              aria-invalid={!!errors.location}
              className={fieldClass}
            />
            {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <textarea
              id="message"
              {...form.register("message")}
              placeholder="Tell us the varieties, quantities and delivery location…"
              rows={4}
              aria-invalid={!!errors.message}
              className="flex w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
            />
            {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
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
                {state.reference && (
                  <p className="mt-1 text-xs font-mono text-muted-foreground">Reference: {state.reference}</p>
                )}
              </div>
            </div>
          )}

          {offline && (
            <p className="rounded-lg bg-reda-soft px-3 py-2 text-xs text-reda-charcoal">
              You are currently offline. The form will keep your entries on this page, but nothing is
              sent until you are back online.
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="btn-shine h-12 w-full rounded-lg text-base shadow-md shadow-primary/20"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  Send enquiry
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            {showRetry && (
              <Button type="button" variant="outline" size="lg" onClick={retry} className="w-full">
                Retry sending when online
              </Button>
            )}

            {offline && !showRetry && (
              <Button type="button" variant="outline" size="lg" onClick={handleSaveDraft} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Save draft on this device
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
            <span>
              Save a copy of this enquiry on this device so I can finish it later. I understand it is
              not sent until I submit it online.
            </span>
          </label>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            Your details stay private. No spam, ever.
          </p>
        </form>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border/70 pt-4">
          <Button asChild variant="outline" className="w-full">
            <a href={`tel:${CONTACT.phonePrimary}`}>
              <Phone className="mr-2 h-4 w-4" />
              Call us
            </a>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <a href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hello Reda Supplies, I would like to enquire about seedlings.")}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp
            </a>
          </Button>
        </div>

        {consent && !offline && state.status !== "success" && (
          <Button type="button" variant="ghost" size="sm" onClick={handleSaveDraft} className="mt-2 w-full">
            <Save className="mr-2 h-4 w-4" />
            Save draft anyway
          </Button>
        )}
      </div>
    </div>
  );
}