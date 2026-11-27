// Run with `npm test`.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { FALLBACK_COVER, getPodcastCover } from "./podcast";
import { site } from "./site";

const realFetch = globalThis.fetch;
let calls;

function respond(status, body = "") {
  globalThis.fetch = async (...args) => {
    calls.push(args);
    return new Response(body, { status });
  };
}

beforeEach(() => {
  calls = [];
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("asks Spotify's oEmbed for the show, revalidated daily", async () => {
  respond(200, JSON.stringify({ thumbnail_url: "https://i.scdn.co/image/abc" }));
  await getPodcastCover();
  const [url, init] = calls[0];
  assert.equal(url, `https://open.spotify.com/oembed?url=${encodeURIComponent(site.podcast.spotify)}`);
  assert.equal(init.next.revalidate, 86400);
});

test("returns the show's cover", async () => {
  respond(200, JSON.stringify({ thumbnail_url: "https://i.scdn.co/image/abc" }));
  assert.equal(await getPodcastCover(), "https://i.scdn.co/image/abc");
});

test("falls back on a server error", async () => {
  respond(500, "oops");
  assert.equal(await getPodcastCover(), FALLBACK_COVER);
  assert.equal(FALLBACK_COVER, "/img/podcast-cover.jpg");
});

test("falls back on invalid JSON", async () => {
  respond(200, "<html>");
  assert.equal(await getPodcastCover(), FALLBACK_COVER);
});

test("falls back when the cover is missing", async () => {
  respond(200, JSON.stringify({ title: "Seeker's Soliloquy" }));
  assert.equal(await getPodcastCover(), FALLBACK_COVER);
});

test("falls back when fetch throws", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed");
  };
  assert.equal(await getPodcastCover(), FALLBACK_COVER);
});

test("falls back when Spotify never answers", async () => {
  globalThis.fetch = () => new Promise(() => {});
  const started = Date.now();
  assert.equal(await getPodcastCover({ timeoutMs: 50 }), FALLBACK_COVER);
  assert.ok(Date.now() - started < 1000);
});

// The cover goes through next/image, so the browser asks this site and the optimizer fetches
// it from Spotify server-side (spec, Privacy: no new third-party requests in the browser).
test("takes a cover from Spotify's current image CDN", async () => {
  const cover = "https://image-cdn-ak.spotifycdn.com/image/ab67656300005f1f5781cb6767ddca26aefa056d";
  respond(200, JSON.stringify({ thumbnail_url: cover }));
  assert.equal(await getPodcastCover(), cover);
});

test("falls back when the cover is anywhere but Spotify's image hosts", async () => {
  for (const cover of [
    "https://evil.example/image/abc",
    "https://i.scdn.co.evil.example/image/abc",
    "http://i.scdn.co/image/abc",
    "https://i.scdn.co/image/abc?track=1",
    "https://i.scdn.co/avatar/abc",
    "https://image-cdn-ak.spotifycdn.com:8443/image/abc",
  ]) {
    respond(200, JSON.stringify({ thumbnail_url: cover }));
    assert.equal(await getPodcastCover(), FALLBACK_COVER, cover);
  }
});

test("the image optimizer may fetch exactly Spotify's image hosts", async () => {
  const { default: config } = await import("../next.config");
  const { SPOTIFY_IMAGE_PATTERNS } = await import("./spotify-image");
  assert.deepEqual(config.images?.remotePatterns, SPOTIFY_IMAGE_PATTERNS);
  assert.deepEqual(
    SPOTIFY_IMAGE_PATTERNS.map((p) => `${p.protocol}://${p.hostname}${p.pathname}`),
    ["https://i.scdn.co/image/**", "https://**.spotifycdn.com/image/**"],
  );
});
