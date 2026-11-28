import type { Metadata } from "next";
import { BackLink, PageHeader } from "@/components/live-sky/page-header";
import { PhotoGallery } from "@/components/photo-gallery";

export const metadata: Metadata = {
  title: "Photo Album — photography by isa23",
  description:
    "A photography album by isa23: sky canvases and arbitrary captures from everyday wandering.",
  alternates: { canonical: "/photo-album" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Photo Album by isa23",
};

export default function PhotoAlbumPage() {
  return (
    <main className="ls-page ls-page--wide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BackLink />
      <PageHeader label="Photography" title="Photo album" />
      <PhotoGallery />
    </main>
  );
}
