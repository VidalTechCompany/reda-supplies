"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
  Printer,
  StickyNote,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  addQuoteNote,
  assignQuote,
  recordAcceptance,
  setApprovedPrice,
  setQuoteStatus,
} from "@/app/admin/quote-actions";
import {
  QUOTE_STATUSES,
  type AdminQuoteItem,
  type QuoteDetail,
  type QuoteStatus,
} from "@/lib/admin/quote-types";
import { formatKES } from "@/lib/data";

type ProfileOption = { id: string; full_name: string | null; role: string };

const STATUS_STYLES: Record<QuoteStatus, string> = {
  NEW: "bg-reda-accent/20 text-reda-primary",
  UNDER_REVIEW: "bg-reda-soft text-reda-growth",
  QUOTED: "bg-reda-soft text-reda-growth",
  ACCEPTED: "bg-reda-primary text-reda-natural",
  REJECTED: "bg-destructive/10 text-destructive",
  COMPLETED: "bg-reda-primary text-reda-natural",
  CLOSED: "bg-muted text-muted-foreground",
};

function itemTotal(item: AdminQuoteItem) {
  const price = item.approved_price ?? item.unit_price;
  return price * item.quantity;
}

export function QuoteDetailView({
  detail,
  profiles,
}: {
  detail: QuoteDetail;
  profiles: ProfileOption[];
}) {
  const router = useRouter();
  const { request, items, notes, history } = detail;
  const [pending, startTransition] = useTransition();
  const [noteDraft, setNoteDraft] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const run = (action: () => Promise<{ status: string; message: string }>) => {
    startTransition(async () => {
      const result = await action();
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const grandTotal = items.reduce((sum, item) => sum + itemTotal(item), 0);
  const phoneDigits = request.phone.replace(/\D/g, "");
  const summaryText = items
    .map((item) => `${item.quantity} × ${item.product_name}${item.variant !== "Standard" ? ` (${item.variant})` : ""}`)
    .join(", ");
  const emailBody = `Hello ${request.full_name},\n\nThank you for your quotation request ${request.reference}.\n\nItems:\n${summaryText}\n\nApproved total: ${formatKES(grandTotal)}\n\nPlease confirm your acceptance and preferred collection/delivery date.\n\nReda Supplies`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-reda-primary">{request.reference}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                STATUS_STYLES[request.status] ?? "bg-muted text-muted-foreground"
              }`}
            >
              {request.status}
            </span>
            {request.accepted_at && (
              <span className="inline-flex items-center gap-1 rounded-full bg-reda-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-reda-primary">
                <CheckCircle2 className="h-3 w-3" /> Accepted
              </span>
            )}
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">{request.full_name}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {new Date(request.created_at).toLocaleString()} · {request.location}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button asChild variant="outline" size="sm" className="h-10">
            <a href={`tel:${request.phone}`}>
              <Phone className="mr-1.5 h-4 w-4" />
              Call
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-10">
            <a
              href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hello ${request.full_name}, this is Reda Supplies regarding quotation ${request.reference}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mr-1.5 h-4 w-4" />
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-10">
            <a
              href={`mailto:${request.email ?? ""}?subject=${encodeURIComponent(`Quotation ${request.reference} — Reda Supplies`)}&body=${encodeURIComponent(emailBody)}`}
            >
              <Mail className="mr-1.5 h-4 w-4" />
              Email
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-10">
            <a href={`/admin/quotes/${request.id}/print`} target="_blank" rel="noopener noreferrer">
              <Printer className="mr-1.5 h-4 w-4" />
              PDF
            </a>
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-card p-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Phone</dt>
          <dd className="mt-0.5 font-medium">{request.phone}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Email</dt>
          <dd className="mt-0.5 truncate font-medium">{request.email || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Location</dt>
          <dd className="mt-0.5 font-medium">{request.location}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Items</dt>
          <dd className="mt-0.5 font-medium">{items.length}</dd>
        </div>
      </dl>

      {request.instructions && (
        <p className="whitespace-pre-line rounded-2xl border border-border/70 bg-reda-soft/50 p-3 text-sm text-reda-charcoal">
          {request.instructions}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2 print:hidden">
        <label className="space-y-1 text-xs">
          <span className="text-muted-foreground">Status</span>
          <select
            value={request.status}
            onChange={(event) => run(() => setQuoteStatus(request.id, event.target.value))}
            disabled={pending}
            className="h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
          >
            {QUOTE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs">
          <span className="text-muted-foreground">Assigned to</span>
          <select
            value={request.assigned_to ?? ""}
            onChange={(event) => run(() => assignQuote(request.id, event.target.value))}
            disabled={pending}
            className="h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
          >
            <option value="">Unassigned</option>
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.full_name || profile.id.slice(0, 8)} ({profile.role})
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Requested products</h2>
          <span className="text-sm font-semibold">{formatKES(grandTotal)}</span>
        </div>
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.product_name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.variant !== "Standard" ? `${item.variant} · ` : ""}
                  {item.quantity} {item.unit}
                  {item.quantity !== 1 ? "s" : ""} × {formatKES(item.unit_price)}
                  {item.approved_price !== null && item.approved_price !== item.unit_price
                    ? ` → ${formatKES(item.approved_price)}`
                    : ""}
                </p>
                {item.quantity < item.min_order_qty && (
                  <p className="text-[11px] font-semibold text-warning">Below minimum order quantity</p>
                )}
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <Input
                  value={priceDrafts[item.id] ?? (item.approved_price !== null ? String(item.approved_price) : "")}
                  onChange={(event) =>
                    setPriceDrafts((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                  inputMode="decimal"
                  placeholder="Approved price"
                  aria-label={`Approved price for ${item.product_name}`}
                  className="h-10 w-32 text-sm"
                />
                <Button
                  size="sm"
                  className="h-10 shrink-0"
                  disabled={pending}
                  onClick={() => run(() => setApprovedPrice(item.id, priceDrafts[item.id] ?? ""))}
                >
                  Save
                </Button>
              </div>
              <span className="shrink-0 text-sm font-semibold sm:w-24 sm:text-right">
                {formatKES(itemTotal(item))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card p-4 print:hidden">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <StickyNote className="h-3.5 w-3.5" />
            Internal notes
          </p>
          {notes.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">No notes yet.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {notes.map((note) => (
                <li key={note.id} className="rounded-lg bg-background p-2 text-xs">
                  <p className="whitespace-pre-line">{note.note}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {new Date(note.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 flex gap-2">
            <Input
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              placeholder="Add a follow-up note"
              className="h-10 text-sm"
            />
            <Button
              size="sm"
              className="h-10 shrink-0"
              disabled={pending || noteDraft.trim().length < 2}
              onClick={() =>
                run(async () => {
                  const result = await addQuoteNote(request.id, noteDraft);
                  if (result.status === "success") setNoteDraft("");
                  return result;
                })
              }
            >
              Add
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card p-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Status history</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">No changes recorded.</p>
          ) : (
            <ol className="mt-2 space-y-1.5">
              {history.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString()}
                  </span>
                  <span className="font-medium">{entry.from_status ?? "—"}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-semibold text-reda-primary">{entry.to_status}</span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-4 flex flex-col gap-2 print:hidden">
            <Button
              variant={request.accepted_at ? "outline" : "default"}
              size="sm"
              className="h-10"
              disabled={pending}
              onClick={() => run(() => recordAcceptance(request.id, !request.accepted_at))}
            >
              {request.accepted_at ? (
                <>
                  <XCircle className="mr-1.5 h-4 w-4" />
                  Clear acceptance
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Record customer acceptance
                </>
              )}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}