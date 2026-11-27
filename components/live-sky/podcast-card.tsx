/* eslint-disable @next/next/no-img-element -- the cover comes from Spotify's CDN (or the local fallback) */
import { site } from "@/lib/site";
import { SheetTrigger } from "@/components/sheets";
import { Icon, type IconName } from "./icons";
import { stagger } from "./stagger";

const PLATFORMS: { label: string; href: string; icon: IconName }[] = [
  { label: "Spotify", href: site.podcast.spotify, icon: "brand-spotify" },
  { label: "Apple", href: site.podcast.apple, icon: "brand-applepodcasts" },
  { label: "YouTube", href: site.podcast.youtube, icon: "brand-youtube" },
];

/** Seeker's Soliloquy: the current cover, Play (the Spotify player in a sheet) and the platforms. */
export function PodcastCard({ cover, i = 9 }: { cover: string; i?: number }) {
  return (
    <section className="ls-card ls-reveal" style={stagger(i)} aria-labelledby="podcast-title">
      <div className="ls-pod">
        <img src={cover} alt={`${site.podcast.name} cover art`} width={84} height={84} className="ls-pod-art" decoding="async" />
        <div>
          <div className="ls-label">Podcast</div>
          <h2 className="ls-title ls-app-title" id="podcast-title">
            {site.podcast.name}
          </h2>
          <p className="ls-oracle-hint ls-app-tagline">latest episodes</p>
        </div>
      </div>
      <div className="ls-pod-row">
        <SheetTrigger sheet={{ name: "podcast" }} className="ls-play ls-press" ariaLabel={`Play ${site.podcast.name}`}>
          <Icon name="play" size={16} />
        </SheetTrigger>
        {PLATFORMS.map((p) => (
          <a key={p.label} className="ls-chip ls-press" href={p.href} target="_blank" rel="noopener noreferrer">
            <Icon name={p.icon} size={14} /> {p.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </section>
  );
}
