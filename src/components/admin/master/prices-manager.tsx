"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/admin/master/data-table";
import { toast } from "@/components/ui/toast";
import { savePriceAction, deletePriceAction } from "@/app/admin/(dashboard)/master/actions";
import type { ItemUomOption, PriceRow } from "@/lib/master/data";
import type { MasterLookups } from "@/lib/master/types";

const priceSchema = z.object({
  item_uom_id: z.string().min(1, "Item UOM is required"),
  price_list_id: z.string().min(1, "Price list is required"),
  purchasing_cost: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  avg_cost: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  selling_price: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  trade_price_code: z.string(),
  tax_code_id: z.string(),
  currency: z.string().min(1),
  effective_date: z.string().min(1, "Effective date is required"),
  expiry_date: z.string(),
  status: z.enum(["active", "expired", "disabled"]),
});

type PriceForm = z.infer<typeof priceSchema>;

const STATUS_STYLES: Record<string, string> = {
  active: "bg-primary/10 text-primary",
  expired: "bg-muted text-muted-foreground",
  disabled: "bg-destructive/10 text-destructive",
};

export function PricesManager({
  rows,
  lookups,
  itemUomOptions,
}: {
  rows: PriceRow[];
  lookups: MasterLookups;
  itemUomOptions: ItemUomOption[];
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PriceForm>({
    resolver: zodResolver(priceSchema) as never,
    defaultValues: {} as PriceForm,
  });

  const openCreate = () => {
    setEditingId(undefined);
    reset({
      item_uom_id: "", price_list_id: lookups.priceLists[0]?.id ?? "",
      purchasing_cost: null, avg_cost: null, selling_price: null,
      trade_price_code: "", tax_code_id: "", currency: "KES",
      effective_date: new Date().toISOString().slice(0, 10), expiry_date: "", status: "active",
    });
    setOpen(true);
  };

  const openEdit = (row: PriceRow) => {
    setEditingId(row.id);
    reset({
      item_uom_id: row.item_uom_id, price_list_id: row.price_list_id,
      purchasing_cost: row.purchasing_cost, avg_cost: row.avg_cost, selling_price: row.selling_price,
      trade_price_code: row.trade_price_code ?? "", tax_code_id: row.tax_code_id ?? "",
      currency: row.currency, effective_date: row.effective_date,
      expiry_date: row.expiry_date ?? "", status: row.status,
    });
    setOpen(true);
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    const result = await savePriceAction(values, editingId);
    setSaving(false);
    if (result.ok) {
      toast.success(editingId ? "Price updated" : "Price created");
      setOpen(false);
    } else {
      toast.error(result.error ?? "Save failed");
    }
  });

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this price record?")) return;
    const result = await deletePriceAction(id);
    if (result.ok) toast.success("Price deleted");
    else toast.error(result.error ?? "Delete failed");
  };

  const columns = useMemo<LegacyColumnDef<PriceRow, unknown>[]>(() => [
    { accessorKey: "item_no", header: "ItemNo", cell: (c) => <span className="font-mono text-xs font-semibold">{c.getValue<string>()}</span> },
    { accessorKey: "uom_code", header: "UOM" },
    { accessorKey: "price_list_code", header: "Price list" },
    { accessorKey: "purchasing_cost", header: "Purchasing", cell: (c) => formatMoney(c.getValue<number | null>()) },
    { accessorKey: "avg_cost", header: "Avg cost", cell: (c) => formatMoney(c.getValue<number | null>()) },
    { accessorKey: "selling_price", header: "Selling", cell: (c) => formatMoney(c.getValue<number | null>()) },
    { accessorKey: "trade_price_code", header: "Trade code" },
    { accessorKey: "effective_date", header: "Effective" },
    { accessorKey: "status", header: "Status", cell: (c) => <span className={`admin-status ${STATUS_STYLES[c.getValue<string>()] ?? "bg-muted text-muted-foreground"}`}>{c.getValue<string>()}</span> },
    {
      id: "actions",
      header: "",
      cell: (info) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" aria-label="Edit" onClick={() => openEdit(info.row.original)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" data-danger="true" aria-label="Delete" onClick={() => onDelete(info.row.original.id)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Price Master</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Selling price stays nullable — TradePrice codes are references, not amounts.</p>
        </div>
        <Button className="h-9 gap-1" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden /> Add price</Button>
      </div>

      <DataTable data={rows} columns={columns} searchPlaceholder="Search prices…" emptyMessage="No prices yet." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:rounded-lg">
          <DialogHeader><DialogTitle>{editingId ? "Edit price" : "Add price"}</DialogTitle></DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="item_uom_id">Item UOM *</Label>
              <select id="item_uom_id" {...register("item_uom_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                <option value="">Select…</option>
                {itemUomOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
              {errors.item_uom_id && <p className="text-xs text-destructive">{errors.item_uom_id.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="price_list_id">Price list *</Label>
              <select id="price_list_id" {...register("price_list_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                {lookups.priceLists.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="purchasing_cost">Purchasing cost</Label><Input id="purchasing_cost" type="number" step="0.01" {...register("purchasing_cost")} /></div>
              <div className="space-y-1.5"><Label htmlFor="avg_cost">Average cost</Label><Input id="avg_cost" type="number" step="0.01" {...register("avg_cost")} /></div>
              <div className="space-y-1.5"><Label htmlFor="selling_price">Selling price (nullable)</Label><Input id="selling_price" type="number" step="0.01" {...register("selling_price")} /></div>
              <div className="space-y-1.5"><Label htmlFor="trade_price_code">Trade price code</Label><Input id="trade_price_code" {...register("trade_price_code")} /></div>
              <div className="space-y-1.5">
                <Label htmlFor="tax_code_id">Tax code</Label>
                <select id="tax_code_id" {...register("tax_code_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">—</option>
                  {lookups.taxCodes.map((t) => <option key={t.id} value={t.id}>{t.code}</option>)}
                </select>
              </div>
              <div className="space-y-1.5"><Label htmlFor="currency">Currency</Label><Input id="currency" {...register("currency")} /></div>
              <div className="space-y-1.5"><Label htmlFor="effective_date">Effective date *</Label><Input id="effective_date" type="date" {...register("effective_date")} /></div>
              <div className="space-y-1.5"><Label htmlFor="expiry_date">Expiry date</Label><Input id="expiry_date" type="date" {...register("expiry_date")} /></div>
              <div className="space-y-1.5">
                <Label htmlFor="status">Status</Label>
                <select id="status" {...register("status")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function formatMoney(value: number | null) {
  if (value === null || value === undefined) return <span className="text-muted-foreground">—</span>;
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}