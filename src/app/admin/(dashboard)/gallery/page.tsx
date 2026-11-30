import { MediaManager } from "@/components/admin/media-manager";

export const metadata = { title: "Gallery" };

export default function AdminGalleryPage() {
  return (
    <MediaManager
      folder="gallery"
      title="Gallery"
      description="Images published in the public gallery."
    />
  );
}