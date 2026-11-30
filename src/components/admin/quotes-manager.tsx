"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { QUOTE_STATUSES, type AdminQuoteRequest, type QuoteStatus } from "@/lib/admin/quote-types";

const STATUS_STYLES: Record<QuoteStatus, string> = {
  NEW: "bg-reda-accent/20 text-reda-primary",
  UNDER_REVIEW: "bg-reda-soft text-reda-growth",
  QUOTED: "bg-reda-soft text-reda-growth",
  ACCEPTED: "bg-reda-primary text-reda-natural",
  REJECTED: "bg-destructive/10 text-destructive",
  COMPLETED: "bg-reda-primary text-reda-natural",
  CLOSED: "bg-muted text-muted-foreground",
};

export function QuotesManager({ quotes }: { quotes: AdminQuoteRequest[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<QuoteStatus | "all">("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes.filter((quote) => {
      if (status !== "all" && quote.status !== status) return false;
      if (!term) return true;
      return (
        quote.reference.toLowerCase().includes(term) ||
        quote.full_name.toLowerCase().includes(term) ||
        quote.phone.toLowerCase().includes(term) ||
        quote.location.toLowerCase().includes(term)
      );
    });
  }, [quotes, search, status]);

  if (quotes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-14 text-center">
        <p className="font-semibold">No quotation requests yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Requests submitted from the website cart will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, name, phone or location…"
            aria-label="Search quotations"
            className="h-11 pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as QuoteStatus | "all")}
          aria-label="Filter by status"
          className="h-11 rounded-lg border border-input bg-background px-3 text-sm sm:w-48"
        >
          <option value="all">All statuses</option>
          {QUOTE_STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          No quotations match your filters.
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((quote) => (
            <li key={quote.id}>
              <Link
                href={`/admin/quotes/${quote.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 transition-colors hover:border-reda-growth/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-reda-soft text-reda-primary">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-mono text-xs font-semibold text-reda-primary">{quote.reference}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        STATUS_STYLES[quote.status] ?? "bg-muted text-muted-foreground"
                      }`}
                    >
                      {quote.status}
                    </span>
                  </div>
                  <p className="truncate text-sm font-medium">{quote.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {quote.item_count} item{quote.item_count !== 1 ? "s" : ""} · {quote.location || quote.phone}
                  </p>
                </div>
                <div className="hidden shrink-0 text-right text-xs text-muted-foreground sm:block">
                  {new Date(quote.created_at).toLocaleDateString()}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}