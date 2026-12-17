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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/admin/master/data-table";
import { toast } from "@/components/ui/toast";

export interface MasterField {
  name: string;
  label: string;
  type: "text" | "number" | "boolean" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  step?: string;
}

interface SimpleMasterManagerProps<T> {
  entity: string;
  title: string;
  description?: string;
  fields: MasterField[];
  rows: T[];
  /** Field name used as the human-readable label in the first column. */
  nameKey: string;
  save: (input: Record<string, unknown>, id?: string) => Promise<{ ok: boolean; error?: string }>;
  remove: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

function buildSchema(fields: MasterField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    if (field.type === "number") {
      shape[field.name] = z.preprocess(
        (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
        z.number({ message: `${field.label} must be a number` }).nullable(),
      );
    } else if (field.type === "boolean") {
      shape[field.name] = z.boolean();
    } else if (field.required) {
      shape[field.name] = z.string().trim().min(1, `${field.label} is required`);
    } else {
      shape[field.name] = z.string();
    }
  }
  return z.object(shape);
}

export function SimpleMasterManager<T>({
  entity,
  title,
  description,
  fields,
  rows,
  nameKey,
  save,
  remove,
}: SimpleMasterManagerProps<T>) {
  const schema = useMemo(() => buildSchema(fields), [fields]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const getId = (row: T) => (row as Record<string, unknown>).id as string;
  const getLabel = (row: T) => String((row as Record<string, unknown>)[nameKey] ?? "");

  const emptyValues = useMemo(() => {
    const values: Record<string, unknown> = {};
    for (const field of fields) {
      values[field.name] = field.type === "boolean" ? false : field.type === "number" ? "" : "";
    }
    return values;
  }, [fields]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema) as never,
    defaultValues: emptyValues,
  });

  const openCreate = () => {
    setEditingId(undefined);
    reset(emptyValues);
    setOpen(true);
  };

  const openEdit = (row: T) => {
    const id = getId(row);
    const record = row as Record<string, unknown>;
    const values: Record<string, unknown> = {};
    for (const field of fields) {
      const value = record[field.name];
      values[field.name] = field.type === "boolean" ? Boolean(value) : value ?? (field.type === "number" ? "" : "");
    }
    setEditingId(id);
    reset(values);
    setOpen(true);
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    const result = await save(values, editingId);
    setSaving(false);
    if (result.ok) {
      toast.success(editingId ? `${title} updated` : `${title} created`);
      setOpen(false);
    } else {
      toast.error(result.error ?? "Save failed");
    }
  });

  const onDelete = async (id: string) => {
    if (!window.confirm(`Delete this ${entity} record? This cannot be undone.`)) return;
    const result = await remove(id);
    if (result.ok) toast.success(`${title} deleted`);
    else toast.error(result.error ?? "Delete failed");
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const columns = useMemo<LegacyColumnDef<any, unknown>[]>(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cols: LegacyColumnDef<any, unknown>[] = [
      {
        accessorFn: (row) => getLabel(row),
        id: "label",
        header: "Name",
        cell: (info) => <span className="font-medium">{info.getValue<string>()}</span>,
      },
    ];
    for (const field of fields) {
      if (field.name === "name") continue;
      cols.push({
        accessorFn: (row) => (row as Record<string, unknown>)[field.name],
        id: field.name,
        header: field.label,
        cell: (info) => {
          const value = info.getValue<unknown>();
          if (field.type === "boolean") return value ? "Yes" : "No";
          if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;
          if (field.type === "select") {
            const match = field.options?.find((o) => o.value === String(value));
            return match?.label ?? String(value);
          }
          return String(value);
        },
      });
    }
    cols.push({
      id: "actions",
      header: "",
      cell: (info) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" aria-label="Edit" onClick={() => openEdit(info.row.original)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="admin-icon-btn h-8 w-8" data-danger="true" aria-label="Delete" onClick={() => onDelete(getId(info.row.original))}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    });
    return cols;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, rows]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        <Button className="h-9 gap-1" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden /> Add {entity}
        </Button>
      </div>

      <DataTable data={rows} columns={columns} searchPlaceholder={`Search ${title.toLowerCase()}…`} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit ${entity}` : `Add ${entity}`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            {fields.map((field) => (
              <div key={field.name} className="space-y-1.5">
                <Label htmlFor={field.name}>{field.label}{field.required && <span className="text-destructive"> *</span>}</Label>
                {field.type === "select" ? (
                  <select
                    id={field.name}
                    {...register(field.name)}
                    className="flex h-10 w-full rounded border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">—</option>
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : field.type === "boolean" ? (
                  <label className="flex h-10 items-center gap-2 text-sm">
                    <input type="checkbox" {...register(field.name)} className="h-4 w-4 rounded border-input text-primary focus:ring-ring" />
                    Enabled
                  </label>
                ) : (
                  <Input
                    id={field.name}
                    type={field.type === "number" ? "number" : "text"}
                    step={field.step}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                )}
                {errors[field.name] && (
                  <p className="text-xs text-destructive">{String(errors[field.name]?.message)}</p>
                )}
              </div>
            ))}
            <DialogFooter className="mt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}