"use client";

import { site, storeLink } from "@/lib/site";
import { useSheets } from "@/components/sheets";
import { useSiteAmbience } from "./ambience";
import { Icon } from "./icons";

/** The floating dock on every page: book a reading (the one pink button), Discord, contact, the Shopify shop, and Ambience on or off. */
export function Dock() {
  const { open } = useSheets();
  const ambience = useSiteAmbience();
  return (
    <nav aria-label="Quick links" className="ls-dock ls-dock--fixed">
      <a
        className="ls-primary ls-press"
        href={site.tarot}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Book a tarot reading"
      >
        <Icon name="tarot-card" size={22} />
      </a>
      <a className="ls-press" href={site.discord.invite} target="_blank" rel="noopener noreferrer" aria-label="Join the Discord server">
        <Icon name="brand-discord" size={20} />
      </a>
      <button type="button" className="ls-press" aria-label="Contact" onClick={() => open({ name: "contact" })}>
        <Icon name="mail" size={21} />
      </button>
      <a className="ls-press" href={storeLink("dock")} target="_blank" rel="noopener noreferrer" aria-label="Screen Sage shop">
        <Icon name="shopping-bag" size={21} />
      </a>
      <button
        type="button"
        className="ls-press ls-dock__ambience"
        aria-label="Ambience"
        aria-pressed={ambience.on}
        aria-busy={ambience.loading || undefined}
        onClick={ambience.toggle}
      >
        <Icon name="music" size={20} />
      </button>
    </nav>
  );
}
