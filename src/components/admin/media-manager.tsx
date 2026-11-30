"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Copy, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { createBrowserClient } from "@/lib/supabase/client";
import { uploadMedia } from "@/lib/storage";

interface MediaItem {
  name: string;
  url: string;
}

export function MediaManager({
  folder,
  title,
  description,
}: {
  folder: string;
  title: string;
  description: string;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(() => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL));
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    try {
      const supabase = createBrowserClient();
      const { data, error } = await supabase.storage.from("media").list(folder, {
        limit: 100,
        sortBy: { column: "name", order: "desc" },
      });
      if (error) throw error;
      setItems(
        (data ?? [])
          .filter((item) => item.name)
          .map((item) => ({
            name: item.name,
            url: supabase.storage.from("media").getPublicUrl(`${folder}/${item.name}`).data.publicUrl,
          })),
      );
    } catch {
      toast.error("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of Array.from(files)) {
        await uploadMedia(file, folder);
        uploaded += 1;
      }
      toast.success(`${uploaded} image${uploaded !== 1 ? "s" : ""} uploaded`);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (item: MediaItem) => {
    try {
      const supabase = createBrowserClient();
      const { error } = await supabase.storage.from("media").remove([`${folder}/${item.name}`]);
      if (error) throw error;
      setItems((current) => current.filter((entry) => entry.name !== item.name));
      toast.success("Image deleted");
    } catch {
      toast.error("Could not delete the image.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-reda-primary px-4 text-sm font-semibold text-reda-natural">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {uploading ? "Uploading…" : "Upload images"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
        </label>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="aspect-square animate-pulse rounded-xl bg-reda-soft" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <p className="font-semibold">No images yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Take a photo with your phone or choose images from your device. They are
            resized automatically before upload.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <div key={item.name} className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-reda-soft">
              <Image src={item.url} alt={item.name} fill sizes="(max-width: 640px) 33vw, 15vw" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-black/60 p-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                <button
                  type="button"
                  aria-label="Copy image URL"
                  onClick={async () => {
                    await navigator.clipboard.writeText(item.url);
                    toast.success("URL copied");
                  }}
                  className="flex h-8 flex-1 items-center justify-center rounded text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete image"
                  onClick={() => remove(item)}
                  className="flex h-8 flex-1 items-center justify-center rounded text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Images are optimised on your device before upload to keep data usage low.
      </p>
    </div>
  );
}