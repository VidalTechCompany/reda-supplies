"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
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

const fieldClass = "h-11 rounded-lg border-input bg-background text-base sm:text-sm";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
}: {
  products: AdminProduct[];
  startNew: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(startNew ? "new" : null);
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);
  const [deleting, startDelete] = useTransition();

  const confirmDelete = () => {
    if (!pendingDelete) return;
    startDelete(async () => {
      const result = await deleteProduct(pendingDelete.id);
      if (result.status === "success") {
        toast.success(result.message);
        setPendingDelete(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">{products.length} products in the catalogue.</p>
        </div>
        <Button className="h-11 w-full sm:w-auto" onClick={() => setEditing("new")}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add product
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <p className="font-semibold">No products yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Add your first product to publish it to the public catalogue.
          </p>
          <Button className="mt-4" onClick={() => setEditing("new")}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add product
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-reda-soft">
                {product.image && (
                  <Image src={product.image} alt={product.name} fill sizes="56px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{product.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  KES {product.price} · {product.stock_quantity} in stock · {product.category}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span
                  className={
                    product.status === "published"
                      ? "hidden rounded-full bg-reda-soft px-2 py-0.5 text-[10px] font-bold uppercase text-reda-primary sm:inline"
                      : "hidden rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground sm:inline"
                  }
                >
                  {product.status}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="touch-target h-10 w-10"
                  onClick={() => setEditing(product)}
                  aria-label={`Edit ${product.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="touch-target h-10 w-10 text-destructive"
                  onClick={() => setPendingDelete(product)}
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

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
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-reda-soft">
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
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base sm:text-sm"
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                {...form.register("status")}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base sm:text-sm"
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
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base sm:text-sm"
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
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { field: "inStock" as const, label: "In stock" },
              { field: "featured" as const, label: "Featured" },
              { field: "bestseller" as const, label: "Bestseller" },
              { field: "newArrival" as const, label: "New arrival" },
            ].map((item) => (
              <label key={item.field} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border px-3 text-sm">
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