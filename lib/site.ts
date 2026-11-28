// Central brand + link configuration. Edit here to update the whole site.

export const site = {
  name: "isa23",
  aliases: ["Screen Sage", "Omniversal Seeker"],
  // Update to the production domain after deploying.
  url: "https://isa23-links.vercel.app",
  tagline: "Where spirituality, science, and story collide",
  heroTagline: "where spirituality, science & story collide",
  bio: "I help people see themselves clearly and evolve intentionally.",
  meta: ["podcast", "software", "photography", "words"],
  equation: "0 = 1 = ∞",

  screenSage: {
    youtube: "https://www.youtube.com/@screenseiji",
    tiktok: "https://www.tiktok.com/@screenseiji",
    instagram: "https://www.instagram.com/screenseiji/",
    website: "https://www.screenseiji.com",
    kofi: "https://ko-fi.com/screenseiji",
    // The Screen Sage shop, on Shopify: the dock's Shop button and the shop link row.
    store: "https://store.screenseiji.com",
  },

  // Readings are booked on Screen Sage; the Daily Oracle card and the dock lead here.
  tarot: "https://www.screenseiji.com/tarot",
  reading: { ask: "Want the full reading?", price: "Written, video or live · from $10" },
  // "View all quests" on the Now card.
  sideQuests: "https://www.screenseiji.com/side-quests",

  anicca: {
    name: "Anicca",
    label: "Chakra tracker · iPhone",
    tagline: "Read your energy. Notice your patterns.",
    chips: ["Free to start", "Mood & energy journal"],
    cta: "Get Anicca on iPhone",
    href: "https://apps.apple.com/us/app/anicca-chakra-tracker/id6832098125",
  },

  // The footer's Ambience track: "Under a Silent Sky", a slow soprano-sax piece made with
  // Gemini's music tool (3:00, 64 kbps AAC, ~1.5 MB). Loads only when someone turns it on.
  ambienceSrc: "/audio/ambience.m4a",

  podcast: {
    name: "Seeker's Soliloquy",
    // Spotify show embed renders the latest episodes with inline playback.
    spotifyShowId: "2w5Gt1BLDsrcSjDyVIdbow",
    spotify: "https://open.spotify.com/show/2w5Gt1BLDsrcSjDyVIdbow",
    apple: "https://podcasts.apple.com/us/podcast/seekers-soliloquy/id1818254857",
    youtube:
      "https://youtube.com/playlist?list=PLFIy7SP1cnaoFKI1RVLYcxcsAphPf796h&si=ojqohZzYw_iNJfa4",
  },

  // Profile visuals come from the invite's `inviter`; live presence from Lanyard.
  discord: {
    userId: "443139654825410561",
    username: "isa23_",
    inviteCode: "2rFyT6nskc",
    invite: "https://discord.gg/2rFyT6nskc",
    profile: "https://discord.com/users/443139654825410561",
    serverName: "Screen Sage Sanctuary",
  },
} as const;

export const sameAs = [
  site.screenSage.youtube,
  site.screenSage.tiktok,
  site.screenSage.instagram,
  site.podcast.spotify,
  site.podcast.apple,
];

/**
 * A store link tagged for analytics, so Shopify can tell which spot on the
 * link hub sent the visit (links open with rel="noreferrer", which hides the
 * referrer). `spot` names where the link sits: dock, link-row, now-card.
 */
export function storeLink(spot: string, href: string = site.screenSage.store): string {
  const url = new URL(href);
  url.searchParams.set("utm_source", "linkhub");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_content", spot);
  return url.toString();
}
