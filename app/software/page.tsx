import type { Metadata } from "next";
import { BackLink, PageHeader } from "@/components/live-sky/page-header";
import { AppGallery } from "@/components/app-gallery";

export const metadata: Metadata = {
  title: "Software — apps for mind, mood & meaning",
  description:
    "Web apps built by isa23: Yggdrasil journaling, Anicca mood tracking, Arcana tarot & astrology, Spoonful Steps, and more.",
  alternates: { canonical: "/software" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Software by isa23",
  description: "Collection of web apps built by isa23.",
};

export default function SoftwarePage() {
  return (
    <main className="ls-page ls-page--wide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BackLink />
      <PageHeader label="Apps for mind, mood & meaning" title="Software">
        Tools I&apos;ve built for journaling, self-reflection, goal-setting, and personal growth, each
        one made with intention. Filter by what you&apos;re looking for and explore the ones that
        resonate.
      </PageHeader>
      <AppGallery />
    </main>
  );
}
