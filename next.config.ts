import type { NextConfig } from "next";
import { SPOTIFY_IMAGE_PATTERNS } from "./lib/spotify-image";

const nextConfig: NextConfig = {
  images: {
    // The podcast cover, fetched from Spotify by the image optimizer rather than the visitor's browser.
    remotePatterns: SPOTIFY_IMAGE_PATTERNS,
  },
};

export default nextConfig;
