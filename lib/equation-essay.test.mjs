import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// /equation carries Isa's essay "0 = 1 = ∞" (Nov 27, 2026), with every source it cites.
const page = readFileSync("app/equation/page.tsx", "utf8");

test("the essay's sections, in order", () => {
  const headings = [...page.matchAll(/<h2>([^<]*)<\/h2>/g)].map((m) => m[1]);
  assert.deepEqual(headings, [
    "Where this came from",
    "Zero: that which is not",
    "One: the boundary",
    "Infinity: fullness from fullness",
    "Where the physics comes in",
    "Holding both",
    "Living with it",
  ]);
  assert.ok(page.includes("Our inner emptiness is itself fullness."), "the closing line");
  assert.ok(!page.includes("A Relatable Synthesis"), "the old essay is gone");
});

test("every source is linked", () => {
  for (const href of [
    "https://sacred-texts.com/hin/sbe15/sbe15079.htm",
    "https://isha.sadhguru.org/us/en/wisdom/article/who-is-shiva-meaning",
    "https://www.freepressjournal.in/spirituality/guiding-light-by-sadhguru-the-first-act-of-creation-was-that-of-shakti",
    "https://iai.tv/articles/schroedinger-and-the-conscious-universe-auid-2192",
    "https://www.cts.cuni.cz/~havel/work/schroe94.html",
    "https://science.nasa.gov/mission/wmap/wmap-overview/",
    "https://www.discovermagazine.com/does-the-universe-go-on-forever-41345",
    "https://quantamagazine.org/john-wheeler-saw-the-tear-in-reality-20240925",
    "https://sacred-texts.com/hin/sbe01/sbe01243.htm",
  ]) {
    assert.ok(page.includes(`href="${href}"`), `missing ${href}`);
  }
});

test("dated Nov 27, 2026, on the page and for search engines", () => {
  assert.ok(page.includes('dateTime="2026-11-27"'), "visible date");
  assert.ok(page.includes('datePublished: "2026-11-27"'), "JSON-LD date");
});
