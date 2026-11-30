"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, MessageCircle, Phone, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { addEnquiryNote, assignEnquiry, fetchEnquiryNotes, setEnquiryStatus } from "@/app/admin/actions";
import type { AdminEnquiry, AdminProfile } from "@/lib/admin/data";

const STATUSES = ["new", "contacted", "quoted", "won", "closed"] as const;

const STATUS_STYLES: Record<string, string> = {
  new: "bg-reda-accent/20 text-reda-primary",
  contacted: "bg-reda-soft text-reda-growth",
  quoted: "bg-reda-soft text-reda-growth",
  won: "bg-reda-primary text-reda-natural",
  closed: "bg-muted text-muted-foreground",
};

export function EnquiriesManager({
  enquiries,
  profiles,
}: {
  enquiries: AdminEnquiry[];
  profiles: AdminProfile[];
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, { id: string; note: string; created_at: string }[]>>({});
  const [noteDraft, setNoteDraft] = useState("");
  const [pending, startTransition] = useTransition();

  const toggle = async (id: string) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    setNoteDraft("");
    if (!notes[id]) {
      const result = await fetchEnquiryNotes(id);
      setNotes((current) => ({ ...current, [id]: result }));
    }
  };

  const changeStatus = (id: string, status: string) => {
    startTransition(async () => {
      const result = await setEnquiryStatus(id, status);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const assign = (id: string, userId: string) => {
    startTransition(async () => {
      const result = await assignEnquiry(id, userId);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const saveNote = (id: string) => {
    startTransition(async () => {
      const result = await addEnquiryNote(id, noteDraft);
      if (result.status === "success") {
        toast.success(result.message);
        setNoteDraft("");
        const refreshed = await fetchEnquiryNotes(id);
        setNotes((current) => ({ ...current, [id]: refreshed }));
      } else {
        toast.error(result.message);
      }
    });
  };

  if (enquiries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-14 text-center">
        <p className="font-semibold">No enquiries yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Customer enquiries submitted on the website will appear here.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {enquiries.map((enquiry) => {
        const expanded = openId === enquiry.id;
        return (
          <li key={enquiry.id} className="rounded-2xl border border-border/70 bg-card">
            <button
              type="button"
              onClick={() => toggle(enquiry.id)}
              aria-expanded={expanded}
              className="flex w-full items-center gap-3 p-3 text-left"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{enquiry.full_name}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLES[enquiry.status] ?? "bg-muted text-muted-foreground"}`}>
                    {enquiry.status}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {enquiry.product || enquiry.location || enquiry.phone}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {enquiry.reference} · {new Date(enquiry.created_at).toLocaleString()}
                </p>
              </div>
              <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>

            {expanded && (
              <div className="space-y-3 border-t border-border px-3 py-3">
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-medium">{enquiry.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="truncate font-medium">{enquiry.email || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Location</dt>
                    <dd className="font-medium">{enquiry.location || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Product</dt>
                    <dd className="font-medium">{enquiry.product || "—"}</dd>
                  </div>
                </dl>

                {enquiry.message && (
                  <p className="whitespace-pre-line rounded-lg bg-reda-soft/60 p-2.5 text-sm text-reda-charcoal">
                    {enquiry.message}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" size="sm" className="h-10">
                    <a href={`tel:${enquiry.phone}`}>
                      <Phone className="mr-1.5 h-4 w-4" />
                      Call
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="h-10">
                    <a
                      href={`https://wa.me/${enquiry.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${enquiry.full_name}, this is Reda Supplies regarding your enquiry ${enquiry.reference ?? ""}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-1.5 h-4 w-4" />
                      WhatsApp
                    </a>
                  </Button>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Status</span>
                    <select
                      value={enquiry.status}
                      onChange={(event) => changeStatus(enquiry.id, event.target.value)}
                      disabled={pending}
                      className="h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Assigned to</span>
                    <select
                      value={enquiry.assigned_to ?? ""}
                      onChange={(event) => assign(enquiry.id, event.target.value)}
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

                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    <StickyNote className="h-3.5 w-3.5" />
                    Follow-up notes
                  </p>
                  {(notes[enquiry.id] ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground">No notes yet.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {(notes[enquiry.id] ?? []).map((note) => (
                        <li key={note.id} className="rounded-lg bg-background p-2 text-xs">
                          <p className="whitespace-pre-line">{note.note}</p>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {new Date(note.created_at).toLocaleString()}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex gap-2">
                    <Input
                      value={noteDraft}
                      onChange={(event) => setNoteDraft(event.target.value)}
                      placeholder="Add a follow-up note"
                      className="h-10 text-sm"
                    />
                    <Button size="sm" className="h-10 shrink-0" onClick={() => saveNote(enquiry.id)} disabled={pending || noteDraft.trim().length < 2}>
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}