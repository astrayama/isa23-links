import { site, sameAs } from "@/lib/site";
import { lockedLinks, primaryLinks, screenSageApps } from "@/lib/links";
import { getDiscordProfile } from "@/lib/discord";
import { getNowUpdated } from "@/lib/now-updated";
import { ProfileHeader } from "@/components/live-sky/profile-header";
import { OracleCard } from "@/components/live-sky/oracle-card";
import { NowCard } from "@/components/live-sky/now-card";
import { JourneyCard } from "@/components/live-sky/journey-card";
import { AppShelf } from "@/components/prism/apps";
import { ListGroup, ListRow } from "@/components/prism/list";
import { PodcastEmbed } from "@/components/podcast-embed";
import { DiscordProfileCard } from "@/components/discord-profile-card";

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

export default async function Home() {
  const [profile, nowUpdated] = await Promise.all([getDiscordProfile(), getNowUpdated()]);

  return (
    <main className="ls-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ProfileHeader profile={profile} />
      <OracleCard />
      <NowCard updated={nowUpdated} />
      <JourneyCard />

      {/* The rest moves to Live Sky with the home page's bottom half. */}
      <PodcastEmbed i={1} />

      <AppShelf
        i={5}
        title="Screen Sage"
        subtitle="videos, apps & the shop"
        image="/img/screen-sage-avatar.jpg"
        apps={screenSageApps}
      />

      <DiscordProfileCard i={6} profile={profile} />

      <ListGroup i={9} header="Explore">
        {primaryLinks.map((link) => (
          <ListRow
            key={link.href}
            title={link.label}
            subtitle={link.description}
            glyph={link.glyph}
            color={link.color}
            href={link.href}
            external={link.external}
          />
        ))}
      </ListGroup>

      <ListGroup
        i={10}
        header="Private"
        footer="Some links are locked for privacy and safety. Feel free to ask me for access!"
      >
        {lockedLinks.map((link) => (
          <ListRow
            key={link.key}
            title={link.label}
            subtitle={link.hint}
            glyph={link.glyph}
            color={link.color}
            locked
            sheet={{ name: "access", link: { key: link.key, label: link.label } }}
          />
        ))}
      </ListGroup>

      <ListGroup i={11} header="Connect">
        <ListRow
          title="Contact"
          subtitle="say hello, collaborate, or ask for access"
          glyph="mail"
          color="mint"
          sheet={{ name: "contact" }}
        />
      </ListGroup>

      <p className="pg-footnote footnote">⟡ made with cosmic energy by isa23 ⟡</p>
    </main>
  );
}
