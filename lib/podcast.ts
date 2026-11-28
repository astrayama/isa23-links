import { site } from "./site";
import { isSpotifyImage } from "./spotify-image";

// The podcast card's cover art, from Spotify's public oEmbed endpoint (no key
// needed), so a new show image shows up without a redeploy. Only Spotify's own image hosts
// count (lib/spotify-image.ts): next/image fetches the cover server-side from those alone.

export const FALLBACK_COVER = "/img/podcast-cover.jpg";

/** The show's current cover URL, or the bundled cover if Spotify fails, changes shape or is slow. Never throws. */
export async function getPodcastCover({ timeoutMs = 5000 }: { timeoutMs?: number } = {}): Promise<string> {
  const url = `https://open.spotify.com/oembed?url=${encodeURIComponent(site.podcast.spotify)}`;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<string>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(FALLBACK_COVER);
    }, timeoutMs);
  });

  const lookup = (async () => {
    try {
      const res = await fetch(url, { next: { revalidate: 86400 }, signal: controller.signal });
      if (!res.ok) return FALLBACK_COVER;
      const data: unknown = await res.json();
      const cover = (data as { thumbnail_url?: unknown } | null)?.thumbnail_url;
      return typeof cover === "string" && isSpotifyImage(cover) ? cover : FALLBACK_COVER;
    } catch {
      return FALLBACK_COVER;
    }
  })();

  try {
    return await Promise.race([lookup, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
