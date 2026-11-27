import { site, sameAs } from "@/lib/site";
import { linkRows } from "@/lib/links";
import { getDiscordProfile } from "@/lib/discord";
import { getNowUpdated } from "@/lib/now-updated";
import { getPodcastCover } from "@/lib/podcast";
import { ProfileHeader } from "@/components/live-sky/profile-header";
import { OracleCard } from "@/components/live-sky/oracle-card";
import { NowCard } from "@/components/live-sky/now-card";
import { JourneyCard } from "@/components/live-sky/journey-card";
import { AppCard } from "@/components/live-sky/app-card";
import { PodcastCard } from "@/components/live-sky/podcast-card";
import { LinkRow } from "@/components/live-sky/link-row";
import { DiscordCard } from "@/components/live-sky/discord-card";
import { PrivateList } from "@/components/live-sky/private-list";
import { FooterControls } from "@/components/live-sky/footer-controls";

// Re-render at most hourly so the Discord profile stays fresh.
export const revalidate = 3600;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "isa23",
  alternateName: ["Screen Sage", "Omniversal Seeker"],
  url: site.url,
  sameAs,
};

// Stagger order: the header's pieces are 0–4, then each card down the page.
const LINKS_FROM = 10;

export default async function Home() {
  const [profile, nowUpdated, cover] = await Promise.all([getDiscordProfile(), getNowUpdated(), getPodcastCover()]);

  return (
    <main className="ls-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ProfileHeader profile={profile} />
      <OracleCard i={5} />
      <NowCard updated={nowUpdated} i={6} />
      <JourneyCard i={7} />

      <AppCard i={8} />
      <PodcastCard cover={cover} i={9} />

      {linkRows.map((link, n) => (
        <LinkRow key={link.href} link={link} i={LINKS_FROM + n} />
      ))}

      <DiscordCard profile={profile} i={14} />
      <PrivateList i={15} />
      <FooterControls i={16} />
    </main>
  );
}
