import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { site, storeLink } from "./site";
import { linkRows } from "./links";

// The Screen Sage shop is open on Shopify at store.screenseiji.com, so every way into
// it goes straight there instead of to the old "Coming soon" sheet.
const STORE = "https://store.screenseiji.com";

test("the store's address lives in lib/site.ts", () => {
  assert.equal(site.screenSage.store, STORE);
});

test("a Screen Sage shop link row follows the Screen Sage website", () => {
  assert.deepEqual(linkRows.slice(0, 2).map((l) => l.label), ["Screen Sage website", "Screen Sage shop"]);
  assert.deepEqual(linkRows[1], { label: "Screen Sage shop", href: storeLink("link-row"), icon: "shopping-bag", external: true });
});

test("the dock's Shop button opens the store, and the coming-soon sheet is gone", () => {
  const dock = readFileSync("components/live-sky/dock.tsx", "utf8");
  assert.match(dock, /href=\{storeLink\("dock"\)\}/);
  assert.ok(!dock.includes('name: "shop"'), "the dock still opens the shop sheet");
  const sheets = readFileSync("components/sheets.tsx", "utf8");
  assert.ok(!sheets.includes('name: "shop"') && !sheets.includes("Coming soon"), "the shop sheet is still there");
});

test("store links carry UTM tags so Shopify can see they came from the link hub", () => {
  const url = new URL(storeLink("dock"));
  assert.equal(url.origin, STORE);
  assert.equal(url.searchParams.get("utm_source"), "linkhub");
  assert.equal(url.searchParams.get("utm_medium"), "referral");
  assert.equal(url.searchParams.get("utm_content"), "dock");
});
