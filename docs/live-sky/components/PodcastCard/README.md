# PodcastCard

The podcast with a play button and three platform chips: Spotify, Apple, YouTube.

**Provides:** the show's Spotify URL and the three platform links.

**Rules:**
- The cover is fetched from Spotify's public oEmbed (`https://open.spotify.com/oembed?url=<show url>`, field `thumbnail_url`, 300×300) at build time and refreshed daily, so it never goes stale again. Keep the repo's file only as the fallback, replaced with the current cover.
- Play is `ls-play` (`strong-bg`); platform chips are quiet `ls-chip` with single-colour marks in `ink`.
