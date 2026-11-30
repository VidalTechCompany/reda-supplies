"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, FileText, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteArticle, saveArticle } from "@/app/admin/actions";
import { articleSchema, type ArticleInput } from "@/lib/validation";
import { uploadMedia } from "@/lib/storage";
import { TiptapEditor } from "./tiptap-editor";
import type { AdminArticle } from "@/lib/admin/data";

type FormValues = ArticleInput;

const fieldClass = "h-11 rounded-lg border-input bg-background text-base sm:text-sm";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function NewsManager({ articles, startNew }: { articles: AdminArticle[]; startNew: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminArticle | "new" | null>(startNew ? "new" : null);
  const [pendingDelete, setPendingDelete] = useState<AdminArticle | null>(null);
  const [deleting, startDelete] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">News &amp; updates</h1>
          <p className="mt-1 text-sm text-muted-foreground">{articles.length} articles.</p>
        </div>
        <Button className="h-11 w-full sm:w-auto" onClick={() => setEditing("new")}>
          <Plus className="mr-1.5 h-4 w-4" />
          Write update
        </Button>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <p className="font-semibold">No articles yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Publish planting advice, nursery news and company announcements.
          </p>
          <Button className="mt-4" onClick={() => setEditing("new")}>
            <Plus className="mr-1.5 h-4 w-4" />
            Write update
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {articles.map((article) => (
            <li key={article.id} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-reda-soft">
                {article.cover_image && (
                  <Image src={article.cover_image} alt={article.title} fill sizes="56px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{article.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {article.status} · {article.slug}
                </p>
              </div>
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" className="touch-target h-10 w-10" onClick={() => setEditing(article)} aria-label={`Edit ${article.title}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="touch-target h-10 w-10 text-destructive"
                  onClick={() => setPendingDelete(article)}
                  aria-label={`Delete ${article.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ArticleEditor
          article={editing === "new" ? null : editing}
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
            <DialogTitle>Delete article?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{pendingDelete?.title} will be permanently removed.</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={deleting}
              onClick={() =>
                startDelete(async () => {
                  if (!pendingDelete) return;
                  const result = await deleteArticle(pendingDelete.id);
                  if (result.status === "success") {
                    toast.success(result.message);
                    setPendingDelete(null);
                    router.refresh();
                  } else {
                    toast.error(result.message);
                  }
                })
              }
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ArticleEditor({
  article,
  onClose,
  onSaved,
}: {
  article: AdminArticle | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [cover, setCover] = useState(article?.cover_image ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(articleSchema) as unknown as Resolver<FormValues>,
    defaultValues: {
      id: article?.id,
      title: article?.title ?? "",
      slug: article?.slug ?? "",
      excerpt: article?.excerpt ?? "",
      content: article?.content ?? "",
      coverImage: article?.cover_image ?? "",
      author: article?.author ?? "",
      tags: article?.tags?.join(", ") ?? "",
      status: article?.status === "published" ? "published" : "draft",
    },
  });

  const { errors } = form.formState;
  const statusValue = useWatch({ control: form.control, name: "status" });

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMedia(file, "news");
      if (url) {
        setCover(url);
        form.setValue("coverImage", url, { shouldValidate: true });
        toast.success("Featured image uploaded");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveArticle({ ...values, content });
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
          <DialogTitle className="text-base">{article ? "Edit article" : "Write update"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...form.register("title", {
                onChange: (event) => {
                  if (!article) form.setValue("slug", slugify(event.target.value));
                },
              })}
              className={fieldClass}
              aria-invalid={!!errors.title}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" {...form.register("slug")} className={fieldClass} aria-invalid={!!errors.slug} />
            {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="excerpt">Excerpt</Label>
            <textarea
              id="excerpt"
              {...form.register("excerpt")}
              rows={2}
              placeholder="Short summary shown on the news page"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-reda-soft">
              {cover ? (
                <Image src={cover} alt="Cover" fill sizes="80px" className="object-cover" />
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
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    Featured image
                  </>
                )}
              </Button>
              <Input
                value={cover}
                onChange={(event) => {
                  setCover(event.target.value);
                  form.setValue("coverImage", event.target.value, { shouldValidate: true });
                }}
                placeholder="or paste an image URL"
                className="h-10 text-xs"
              />
            </div>
          </div>
          {errors.coverImage && <p className="text-xs text-destructive">{errors.coverImage.message}</p>}

          <div className="space-y-1.5">
            <Label>Content</Label>
            <TiptapEditor content={content} onChange={setContent} />
            {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="author">Author</Label>
              <Input id="author" {...form.register("author")} placeholder="Reda Agronomy Team" className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input id="tags" {...form.register("tags")} placeholder="Agronomy, Care guide" className={fieldClass} />
            </div>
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

          <div className="flex gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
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
                  {statusValue === "published" ? <FileText className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
                  {statusValue === "published" ? "Publish" : "Save draft"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}