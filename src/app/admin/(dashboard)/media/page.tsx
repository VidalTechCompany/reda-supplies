import { MediaManager } from "@/components/admin/media-manager";

export const metadata = { title: "Media library" };

export default function AdminMediaPage() {
  return (
    <MediaManager
      folder="products"
      title="Media library"
      description="Upload and manage product photographs."
    />
  );
}