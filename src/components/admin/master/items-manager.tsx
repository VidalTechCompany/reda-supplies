"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";
import { Pencil, Plus, Trash2, Upload, PackageCheck, PackageX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/admin/master/data-table";
import { toast } from "@/components/ui/toast";
import {
  saveItemAction,
  deleteItemAction,
  setItemStatusAction,
  getItemUomsAction,
  saveItemUomAction,
  deleteItemUomAction,
} from "@/app/admin/(dashboard)/master/actions";
import type { Item, MasterLookups } from "@/lib/master/types";

const itemSchema = z.object({
  item_no: z.string().trim().min(1, "ItemNo is required"),
  description: z.string().trim().min(1, "ItemDescription is required"),
  item_type: z.enum(["StockItem", "Service"]),
  pack_size: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  uom_id: z.string(),
  units_per_pack: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  purchasing_cost: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  avg_cost: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable()),
  tax_code_id: z.string(),
  trade_price_code: z.string(),
  supplier_id: z.string(),
  legacy_status: z.string(),
  subgroup_id: z.string(),
  division_id: z.string(),
  status: z.enum(["unpublished", "published", "archived"]),
  hs_code: z.string(),
});

type ItemForm = z.infer<typeof itemSchema>;

type UomRow = {
  id?: string;
  uom_id: string;
  pack_size: number | null;
  units_per_pack: number | null;
  is_default: boolean;
  is_purchasing: boolean;
  is_selling: boolean;
  review_status: "ok" | "review" | "invalid";
};

const STATUS_STYLES: Record<string, string> = {
  published: "bg-primary/10 text-primary",
  unpublished: "bg-muted text-muted-foreground",
  archived: "bg-destructive/10 text-destructive",
};

export function ItemsManager({ items, lookups }: { items: Item[]; lookups: MasterLookups }) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [uomRows, setUomRows] = useState<UomRow[]>([]);
  const [originalUomIds, setOriginalUomIds] = useState<string[]>([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema) as never,
    defaultValues: {} as ItemForm,
  });

  const uomById = useMemo(() => new Map(lookups.uoms.map((u) => [u.id, u])), [lookups.uoms]);
  const supplierName = useMemo(() => new Map(lookups.suppliers.map((s) => [s.id, s.name])), [lookups.suppliers]);
  const divisionName = useMemo(() => new Map(lookups.divisions.map((d) => [d.code, d.name])), [lookups.divisions]);

  const openCreate = () => {
    setEditingId(undefined);
    setUomRows([]);
    setOriginalUomIds([]);
    reset({
      item_no: "", description: "", item_type: "StockItem", pack_size: null, uom_id: "",
      units_per_pack: null, purchasing_cost: null, avg_cost: null, tax_code_id: "",
      trade_price_code: "", supplier_id: "", legacy_status: "", subgroup_id: "",
      division_id: "", status: "unpublished", hs_code: "",
    });
    setOpen(true);
  };

  const openEdit = async (item: Item) => {
    setEditingId(item.id);
    reset({
      item_no: item.item_no, description: item.description, item_type: item.item_type,
      pack_size: item.pack_size, uom_id: item.uom_id ?? "", units_per_pack: item.units_per_pack,
      purchasing_cost: item.purchasing_cost, avg_cost: item.avg_cost, tax_code_id: item.tax_code_id ?? "",
      trade_price_code: item.trade_price_code ?? "", supplier_id: item.supplier_id ?? "",
      legacy_status: item.legacy_status ?? "", subgroup_id: item.subgroup_id ?? "",
      division_id: item.division_id ?? "", status: item.status, hs_code: item.hs_code ?? "",
    });
    const loaded = await getItemUomsAction(item.id);
    const existing = loaded.ok ? loaded.rows ?? [] : [];
    setOriginalUomIds(existing.map((e) => e.id));
    setUomRows(existing.map((e) => ({
      id: e.id, uom_id: e.uom_id, pack_size: e.pack_size, units_per_pack: e.units_per_pack,
      is_default: e.is_default, is_purchasing: e.is_purchasing, is_selling: e.is_selling,
      review_status: e.review_status,
    })));
    setOpen(true);
  };

  const addUomRow = () => {
    const firstUom = lookups.uoms[0]?.id ?? "";
    setUomRows((rows) => [...rows, {
      uom_id: firstUom, pack_size: null, units_per_pack: null,
      is_default: rows.length === 0, is_purchasing: false, is_selling: false, review_status: "ok",
    }]);
  };

  const updateUomRow = (index: number, patch: Partial<UomRow>) => {
    setUomRows((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const removeUomRow = (index: number) => setUomRows((rows) => rows.filter((_, i) => i !== index));

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    const result = await saveItemAction(values, editingId);
    if (!result.ok) {
      setSaving(false);
      toast.error(result.error ?? "Save failed");
      return;
    }
    const itemId = editingId ?? result.id!;
    // reconcile item uoms
    for (const row of uomRows) {
      await saveItemUomAction({
        item_id: itemId, uom_id: row.uom_id, pack_size: row.pack_size,
        units_per_pack: row.units_per_pack, is_default: row.is_default,
        is_purchasing: row.is_purchasing, is_selling: row.is_selling,
        review_status: row.units_per_pack === 0 ? "review" : row.review_status,
      });
    }
    for (const id of originalUomIds) {
      if (!uomRows.some((r) => r.id === id)) await deleteItemUomAction(id);
    }
    setSaving(false);
    toast.success(editingId ? "Item updated" : "Item created");
    setOpen(false);
  });

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    const result = await deleteItemAction(id);
    if (result.ok) toast.success("Item deleted");
    else toast.error(result.error ?? "Delete failed");
  };

  const togglePublish = async (item: Item) => {
    if (item.status !== "published" && !item.division_id) {
      toast.error("Assign a division before publishing this item.");
      return;
    }
    const next = item.status === "published" ? "unpublished" : "published";
    const result = await setItemStatusAction(item.id, next);
    if (result.ok) toast.success(next === "published" ? "Item published" : "Item unpublished");
    else toast.error(result.error ?? "Update failed");
  };

  const columns = useMemo<LegacyColumnDef<Item, unknown>[]>(() => [
    { accessorKey: "item_no", header: "ItemNo", cell: (c) => <span className="font-mono text-xs font-semibold">{c.getValue<string>()}</span> },
    { accessorKey: "description", header: "Description", cell: (c) => <span className="block max-w-[280px] truncate">{c.getValue<string>()}</span> },
    { accessorKey: "item_type", header: "Type" },
    { accessorFn: (row) => (row.division_id ? divisionName.get(row.division_id) ?? row.division_id : ""), id: "division", header: "Division", cell: (c) => c.getValue<string>() || <span className="text-muted-foreground">Unassigned</span> },
    { accessorFn: (row) => (row.uom_id ? uomById.get(row.uom_id)?.code ?? "" : ""), id: "uom", header: "UOM" },
    { accessorFn: (row) => supplierName.get(row.supplier_id ?? "") ?? "", id: "supplier", header: "Supplier" },
    { accessorKey: "status", header: "Status", cell: (c) => <span className={`admin-status ${STATUS_STYLES[c.getValue<string>()] ?? "bg-muted text-muted-foreground"}`}>{c.getValue<string>()}</span> },
    {
      id: "actions",
      header: "",
      cell: (info) => {
        const item = info.row.original;
        return (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" aria-label={item.status === "published" ? "Unpublish" : "Publish"} onClick={() => togglePublish(item)}>
              {item.status === "published" ? <PackageX className="h-4 w-4" /> : <PackageCheck className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" aria-label="Edit" onClick={() => openEdit(item)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" data-danger="true" aria-label="Delete" onClick={() => onDelete(item.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [divisionName, uomById, supplierName]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Item Master</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Manage stock items and services, divisions and publication.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="h-9 gap-1">
            <Link href="/admin/master/import"><Upload className="h-4 w-4" aria-hidden /> Bulk import</Link>
          </Button>
          <Button className="h-9 gap-1" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden /> Add item
          </Button>
        </div>
      </div>

      <DataTable data={items} columns={columns} searchPlaceholder="Search items…" emptyMessage="No items yet. Import the Item Master or add one." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit item" : "Add item"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="item_no">ItemNo *</Label>
                <Input id="item_no" {...register("item_no")} />
                {errors.item_no && <p className="text-xs text-destructive">{errors.item_no.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="item_type">Item type</Label>
                <select id="item_type" {...register("item_type")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="StockItem">StockItem</option>
                  <option value="Service">Service</option>
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="description">ItemDescription *</Label>
                <Input id="description" {...register("description")} />
                {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="division_id">Division</Label>
                <select id="division_id" {...register("division_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">Unassigned</option>
                  {lookups.divisions.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="status">Publication status</Label>
                <select id="status" {...register("status")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="unpublished">Unpublished</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="uom_id">Primary UOM</Label>
                <select id="uom_id" {...register("uom_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">—</option>
                  {lookups.uoms.map((u) => <option key={u.id} value={u.id}>{u.code} — {u.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pack_size">Pack size</Label>
                <Input id="pack_size" type="number" step="0.001" {...register("pack_size")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="units_per_pack">Units per pack</Label>
                <Input id="units_per_pack" type="number" step="0.001" {...register("units_per_pack")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="supplier_id">Supplier</Label>
                <select id="supplier_id" {...register("supplier_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">—</option>
                  {lookups.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subgroup_id">Subgroup</Label>
                <select id="subgroup_id" {...register("subgroup_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">—</option>
                  {lookups.subgroups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tax_code_id">Tax code</Label>
                <select id="tax_code_id" {...register("tax_code_id")} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                  <option value="">—</option>
                  {lookups.taxCodes.map((t) => <option key={t.id} value={t.id}>{t.code}{t.name ? ` — ${t.name}` : ""}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trade_price_code">Trade price code</Label>
                <Input id="trade_price_code" placeholder="Reference code e.g. S004" {...register("trade_price_code")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="purchasing_cost">Purchasing cost</Label>
                <Input id="purchasing_cost" type="number" step="0.01" {...register("purchasing_cost")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="avg_cost">Average cost</Label>
                <Input id="avg_cost" type="number" step="0.01" {...register("avg_cost")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="legacy_status">Legacy status code</Label>
                <Input id="legacy_status" placeholder="e.g. 2" {...register("legacy_status")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hs_code">HS code</Label>
                <Input id="hs_code" {...register("hs_code")} />
              </div>
            </div>

            <div className="space-y-2 rounded-md border border-border p-3">
              <div className="flex items-center justify-between">
                <Label>Item UOMs</Label>
                <Button type="button" variant="outline" size="sm" className="h-8 gap-1" onClick={addUomRow}>
                  <Plus className="h-3.5 w-3.5" aria-hidden /> Add UOM
                </Button>
              </div>
              {uomRows.length === 0 && <p className="text-xs text-muted-foreground">No additional UOMs configured.</p>}
              {uomRows.map((row, index) => (
                <div key={index} className="grid grid-cols-2 items-end gap-2 rounded border border-border/70 p-2 sm:grid-cols-4">
                  <div className="space-y-1">
                    <Label className="text-[11px]">UOM</Label>
                    <select value={row.uom_id} onChange={(e) => updateUomRow(index, { uom_id: e.target.value })} className="h-9 w-full rounded border border-input bg-background px-2 text-xs">
                      {lookups.uoms.map((u) => <option key={u.id} value={u.id}>{u.code}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Units/pkg</Label>
                    <Input type="number" step="0.001" value={row.units_per_pack ?? ""} onChange={(e) => updateUomRow(index, { units_per_pack: e.target.value === "" ? null : Number(e.target.value) })} className="h-9 text-xs" />
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <label className="flex items-center gap-1"><input type="checkbox" checked={row.is_default} onChange={(e) => updateUomRow(index, { is_default: e.target.checked })} />Default</label>
                    <label className="flex items-center gap-1"><input type="checkbox" checked={row.is_purchasing} onChange={(e) => updateUomRow(index, { is_purchasing: e.target.checked })} />Purchasing</label>
                    <label className="flex items-center gap-1"><input type="checkbox" checked={row.is_selling} onChange={(e) => updateUomRow(index, { is_selling: e.target.checked })} />Selling</label>
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" data-danger="true" aria-label="Remove UOM" onClick={() => removeUomRow(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {uomRows.some((r) => r.units_per_pack === 0) && (
                <p className="text-[11px] text-warning">Zero units-per-pack flagged for review.</p>
              )}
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