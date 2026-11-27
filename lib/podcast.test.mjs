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
