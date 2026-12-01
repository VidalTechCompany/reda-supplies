"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpDown,
  Camera,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { productSchema, type ProductInput } from "@/lib/validation";
import { CATEGORIES } from "@/lib/data";
import { uploadMedia } from "@/lib/storage";
import type { AdminProduct } from "@/lib/admin/data";

type FormValues = ProductInput;

export type ProductFilters = {
  group?: string;
  availability?: string;
  category?: string;
  q?: string;
};

const fieldClass = "h-11 rounded border-input bg-background text-base sm:text-sm";
const selectClass = "h-9 rounded border border-input bg-background px-2 text-[13px]";

const GROUP_LABELS: Record<string, string> = {
  trees: "Tree Nursery",
  seedlings: "Seedlings",
  inputs: "Farm Inputs",
};

const GROUP_OF: Record<string, string> = {
  "fruit-trees": "trees",
  "ornamental-trees": "trees",
  "indigenous-trees": "trees",
  "hedge-plants": "trees",
  "vegetable-seedlings": "seedlings",
  "flower-seedlings": "seedlings",
  "herbs": "inputs",
  "indoor-plants": "inputs",
};

const PAGE_SIZE = 10;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function availabilityOf(product: AdminProduct) {
  if (!product.in_stock || product.stock_quantity <= 0) {
    return { label: "Out of stock", className: "bg-destructive/10 text-destructive" };
  }
  if (product.stock_quantity <= 10) {
    return { label: "Low stock", className: "bg-warning/10 text-warning" };
  }
  return { label: "In stock", className: "bg-reda-soft text-reda-primary" };
}

function emptyProduct(): FormValues {
  return {
    name: "",
    slug: "",
    category: "fruit-trees",
    price: 0,
    oldPrice: "",
    shortDescription: "",
    description: "",
    image: "",
    images: [],
    height: "",
    potSize: "",
    stockQuantity: 0,
    inStock: true,
    featured: false,
    bestseller: false,
    newArrival: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    status: "draft",
  };
}

export function ProductsManager({
  products,
  startNew,
  initialFilters,
}: {
  products: AdminProduct[];
  startNew: boolean;
  initialFilters?: ProductFilters;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(startNew ? "new" : null);
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);
  const [deleting, startDelete] = useTransition();

  const [search, setSearchState] = useState(initialFilters?.q ?? "");
  const [group, setGroupState] = useState(initialFilters?.group ?? "all");
  const [category, setCategoryState] = useState(initialFilters?.category ?? "all");
  const [status, setStatusState] = useState("all");
  const [availability, setAvailabilityState] = useState(initialFilters?.availability ?? "all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: "name" | "stock"; dir: "asc" | "desc" } | null>(null);

  const resetPaging = () => {
    setPage(1);
    setSelected(new Set());
  };
  const setSearch = (value: string) => {
    setSearchState(value);
    resetPaging();
  };
  const setGroup = (value: string) => {
    setGroupState(value);
    resetPaging();
  };
  const setCategory = (value: string) => {
    setCategoryState(value);
    resetPaging();
  };
  const setStatus = (value: string) => {
    setStatusState(value);
    resetPaging();
  };
  const setAvailability = (value: string) => {
    setAvailabilityState(value);
    resetPaging();
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter((product) => {
      if (group !== "all" && (GROUP_OF[product.category] ?? "other") !== group) return false;
      if (category !== "all" && product.category !== category) return false;
      if (status !== "all" && product.status !== status) return false;
      if (availability === "low" && product.stock_quantity > 10) return false;
      if (availability === "out" && product.in_stock && product.stock_quantity > 0) return false;
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.slug.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
      );
    });
    if (sort) {
      list.sort((a, b) => {
        const result =
          sort.key === "name"
            ? a.name.localeCompare(b.name)
            : a.stock_quantity - b.stock_quantity;
        return sort.dir === "asc" ? result : -result;
      });
    }
    return list;
  }, [products, search, group, category, status, availability, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const allPageSelected = pageItems.length > 0 && pageItems.every((item) => selected.has(item.id));

  const toggleSort = (key: "name" | "stock") =>
    setSort((current) =>
      current?.key === key
        ? current.dir === "asc"
          ? { key, dir: "desc" }
          : null
        : { key, dir: "asc" },
    );

  const toggleRow = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const togglePage = () =>
    setSelected((current) => {
      const next = new Set(current);
      if (allPageSelected) pageItems.forEach((item) => next.delete(item.id));
      else pageItems.forEach((item) => next.add(item.id));
      return next;
    });

  const confirmDelete = () => {
    if (!pendingDelete) return;
    startDelete(async () => {
      const result = await deleteProduct(pendingDelete.id);
      if (result.status === "success") {
        toast.success(result.message);
        setPendingDelete(null);
        setSelected((current) => {
          const next = new Set(current);
          next.delete(pendingDelete.id);
          return next;
        });
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const bulkDelete = () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    startDelete(async () => {
      let removed = 0;
      for (const id of ids) {
        const result = await deleteProduct(id);
        if (result.status === "success") removed += 1;
      }
      toast.success(`${removed} product${removed !== 1 ? "s" : ""} deleted`);
      setSelected(new Set());
      router.refresh();
    });
  };

  const hasFilters = search || group !== "all" || category !== "all" || status !== "all" || availability !== "all";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {filtered.length} of {products.length} products
            {group !== "all" && GROUP_LABELS[group] ? ` · ${GROUP_LABELS[group]}` : ""}
          </p>
        </div>
        <Button className="h-9 w-full sm:w-auto" onClick={() => setEditing("new")}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add product
        </Button>
      </div>

      <div className="admin-panel">
        <div className="flex flex-col gap-2 border-b border-border p-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className="h-9 pl-8 pr-8 text-[13px]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              aria-label="Filter by division"
              className={selectClass}
            >
              <option value="all">All divisions</option>
              <option value="trees">Tree Nursery</option>
              <option value="seedlings">Seedlings</option>
              <option value="inputs">Farm Inputs</option>
            </select>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
              className={selectClass}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <select
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              aria-label="Filter by availability"
              className={selectClass}
            >
              <option value="all">Availability</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by status"
              className={selectClass}
            >
              <option value="all">Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {selected.size > 0 && (
          <div className="flex items-center justify-between gap-2 border-b border-border bg-reda-soft/60 px-2.5 py-2">
            <span className="text-[13px] font-medium">{selected.size} selected</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="h-8 text-[13px]" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="h-8 text-[13px]"
                disabled={deleting}
                onClick={bulkDelete}
              >
                {deleting ? "Deleting…" : "Delete selected"}
              </Button>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <p className="text-sm font-semibold">
              {products.length === 0 ? "No products yet" : "No products match your filters"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">
              {products.length === 0
                ? "Add your first product to publish it to the public catalogue."
                : "Try adjusting the search or filters."}
            </p>
            {products.length === 0 ? (
              <Button className="mt-4 h-9" onClick={() => setEditing("new")}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add product
              </Button>
            ) : (
              hasFilters && (
                <Button
                  variant="outline"
                  className="mt-4 h-9"
                  onClick={() => {
                    setSearch("");
                    setGroup("all");
                    setCategory("all");
                    setStatus("all");
                    setAvailability("all");
                  }}
                >
                  Clear filters
                </Button>
              )
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="w-9">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={togglePage}
                        aria-label="Select all on this page"
                        className="h-4 w-4 rounded border-input text-reda-primary focus:ring-reda-growth"
                      />
                    </th>
                    <th>
                      <button
                        type="button"
                        onClick={() => toggleSort("name")}
                        className="inline-flex items-center gap-1 uppercase hover:text-foreground"
                      >
                        Product <ArrowUpDown className="h-3 w-3" aria-hidden />
                      </button>
                    </th>
                    <th>Category</th>
                    <th>Division</th>
                    <th>
                      <button
                        type="button"
                        onClick={() => toggleSort("stock")}
                        className="inline-flex items-center gap-1 uppercase hover:text-foreground"
                      >
                        Availability <ArrowUpDown className="h-3 w-3" aria-hidden />
                      </button>
                    </th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((product) => {
                    const availabilityInfo = availabilityOf(product);
                    return (
                      <tr key={product.id} data-selected={selected.has(product.id)}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selected.has(product.id)}
                            onChange={() => toggleRow(product.id)}
                            aria-label={`Select ${product.name}`}
                            className="h-4 w-4 rounded border-input text-reda-primary focus:ring-reda-growth"
                          />
                        </td>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-border bg-reda-soft">
                              {product.image && (
                                <Image
                                  src={product.image}
                                  alt={product.name}
                                  fill
                                  sizes="36px"
                                  className="object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium">{product.name}</p>
                              <p className="truncate text-xs text-muted-foreground">{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-muted-foreground">{product.category}</td>
                        <td className="text-muted-foreground">
                          {GROUP_LABELS[GROUP_OF[product.category] ?? ""] ?? "—"}
                        </td>
                        <td>
                          <span className={`admin-status ${availabilityInfo.className}`}>
                            {availabilityInfo.label}
                          </span>
                          <span className="ml-1.5 text-xs text-muted-foreground">
                            {product.stock_quantity}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`admin-status ${
                              product.status === "published"
                                ? "bg-reda-soft text-reda-primary"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {product.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => setEditing(product)}
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              data-danger="true"
                              onClick={() => setPendingDelete(product)}
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-border md:hidden">
              {pageItems.map((product) => {
                const availabilityInfo = availabilityOf(product);
                return (
                  <li key={product.id} className="flex items-start gap-2.5 p-2.5">
                    <input
                      type="checkbox"
                      checked={selected.has(product.id)}
                      onChange={() => toggleRow(product.id)}
                      aria-label={`Select ${product.name}`}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-input text-reda-primary focus:ring-reda-growth"
                    />
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded border border-border bg-reda-soft">
                      {product.image && (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{product.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {product.category} · {product.stock_quantity} in stock
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className={`admin-status ${availabilityInfo.className}`}>
                          {availabilityInfo.label}
                        </span>
                        <span
                          className={`admin-status ${
                            product.status === "published"
                              ? "bg-reda-soft text-reda-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => setEditing(product)}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        data-danger="true"
                        onClick={() => setPendingDelete(product)}
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-2 border-t border-border px-2.5 py-2 text-xs text-muted-foreground">
                <span>
                  {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    className="admin-icon-btn disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-1">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    className="admin-icon-btn disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {editing && (
        <ProductEditor
          product={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      <Dialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete product?</DialogTitle>
            <DialogDescription>
              {pendingDelete?.name} will be removed from the catalogue. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" className="flex-1" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductEditor({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(product?.image ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(productSchema) as unknown as Resolver<FormValues>,
    defaultValues: product
      ? {
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category as FormValues["category"],
          price: product.price,
          oldPrice: product.old_price ?? "",
          shortDescription: product.short_description ?? "",
          description: product.description ?? "",
          image: product.image,
          images: product.images ?? [product.image],
          height: product.height ?? "",
          potSize: product.pot_size ?? "",
          stockQuantity: product.stock_quantity,
          inStock: product.in_stock,
          featured: product.featured,
          bestseller: product.bestseller ?? false,
          newArrival: product.new_arrival ?? false,
          careLevel: (product.care_level as FormValues["careLevel"]) ?? "easy",
          sunlight: product.sunlight ?? "Full sun",
          watering: product.watering ?? "Weekly",
          status: product.status === "published" ? "published" : "draft",
        }
      : emptyProduct(),
  });

  const { errors } = form.formState;
  const imageValue = useWatch({ control: form.control, name: "image" });

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMedia(file, "products");
      if (url) {
        form.setValue("image", url, { shouldValidate: true });
        setImagePreview(url);
        toast.success("Image uploaded");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveProduct(values);
      if (result.status === "success") {
        toast.success(result.message);
        onSaved();
      } else {
        toast.error(result.message);
      }
    });
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto p-0">
        <DialogHeader className="border-b border-border px-4 py-3">
          <DialogTitle className="text-base">{product ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription className="text-xs">
            Changes go live on the website as soon as you publish.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 p-4">
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-reda-soft">
              {imagePreview ? (
                <Image src={imagePreview} alt="Preview" fill sizes="80px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-muted-foreground">
                  <Camera className="h-6 w-6" />
                </span>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 w-full"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    Take or choose photo
                  </>
                )}
              </Button>
              <Input
                value={imageValue}
                onChange={(event) => {
                  form.setValue("image", event.target.value, { shouldValidate: true });
                  setImagePreview(event.target.value);
                }}
                placeholder="or paste an image URL"
                className="h-10 text-xs"
              />
            </div>
          </div>
          {errors.image && <p className="text-xs text-destructive">{errors.image.message}</p>}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                {...form.register("name", {
                  onChange: (event) => {
                    if (!product) form.setValue("slug", slugify(event.target.value));
                  },
                })}
                className={fieldClass}
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" {...form.register("slug")} className={fieldClass} aria-invalid={!!errors.slug} />
              {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                {...form.register("category")}
                className="h-11 w-full rounded border border-input bg-background px-3 text-base sm:text-sm"
              >
                {CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                {...form.register("status")}
                className="h-11 w-full rounded border border-input bg-background px-3 text-base sm:text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (KES)</Label>
              <Input id="price" type="number" inputMode="numeric" {...form.register("price")} className={fieldClass} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="oldPrice">Old price (optional)</Label>
              <Input id="oldPrice" type="number" inputMode="numeric" {...form.register("oldPrice")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stockQuantity">Stock quantity</Label>
              <Input
                id="stockQuantity"
                type="number"
                inputMode="numeric"
                {...form.register("stockQuantity")}
                className={fieldClass}
              />
              {errors.stockQuantity && <p className="text-xs text-destructive">{errors.stockQuantity.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="careLevel">Care level</Label>
              <select
                id="careLevel"
                {...form.register("careLevel")}
                className="h-11 w-full rounded border border-input bg-background px-3 text-base sm:text-sm"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="height">Height</Label>
              <Input id="height" {...form.register("height")} placeholder="e.g. 40-60 cm" className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="potSize">Pot size</Label>
              <Input id="potSize" {...form.register("potSize")} placeholder="e.g. 6 inch" className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sunlight">Sunlight</Label>
              <Input id="sunlight" {...form.register("sunlight")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="watering">Watering</Label>
              <Input id="watering" {...form.register("watering")} className={fieldClass} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="shortDescription">Short description</Label>
            <Input id="shortDescription" {...form.register("shortDescription")} className={fieldClass} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Full description</Label>
            <textarea
              id="description"
              {...form.register("description")}
              rows={5}
              className="w-full rounded border border-input bg-background px-3 py-2.5 text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { field: "inStock" as const, label: "In stock" },
              { field: "featured" as const, label: "Featured" },
              { field: "bestseller" as const, label: "Bestseller" },
              { field: "newArrival" as const, label: "New arrival" },
            ].map((item) => (
              <label key={item.field} className="flex min-h-[44px] items-center gap-2 rounded border border-border px-3 text-sm">
                <input
                  type="checkbox"
                  {...form.register(item.field)}
                  className="h-4 w-4 rounded border-input text-reda-primary focus:ring-reda-growth"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="flex gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              <X className="mr-1.5 h-4 w-4" />
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={pending || uploading}>
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save product
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}