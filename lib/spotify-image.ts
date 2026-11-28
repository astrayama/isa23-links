// Spotify's cover art hosts. The podcast cover is drawn through next/image, so a visitor's
// browser asks this site for it and the image optimizer fetches it from Spotify server-side
// (spec, Privacy: no new third-party requests in the browser). next.config.ts allows exactly
// these patterns, and getPodcastCover takes nothing else.

export const SPOTIFY_IMAGE_PATTERNS: { protocol: "https"; hostname: string; pathname: string; search: string }[] = [
  { protocol: "https", hostname: "i.scdn.co", pathname: "/image/**", search: "" },
  { protocol: "https", hostname: "**.spotifycdn.com", pathname: "/image/**", search: "" },
];

/** True for an https Spotify cover image URL with no port or query, the only covers next/image will serve. */
export function isSpotifyImage(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  const host = u.hostname === "i.scdn.co" || u.hostname.endsWith(".spotifycdn.com");
  return u.protocol === "https:" && host && u.port === "" && u.search === "" && u.pathname.startsWith("/image/");
}
