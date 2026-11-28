// Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NOW_PALETTE, now, questColor } from "./now";
import { parseInline } from "./inline-links";

test("Building names the Shopify storefront, linked to the store", () => {
  const building = now.items.find((i) => i.label === "Building");
  assert.deepEqual(parseInline(building.value), [
    { text: "Pantheon | " },
    { text: "Shopify storefront", href: "https://store.screenseiji.com/?utm_source=linkhub&utm_medium=referral&utm_content=now-card" },
  ]);
});

test("Watching / Seeking / Building values can hold links, like quest lines", () => {
  const card = readFileSync("components/live-sky/now-card.tsx", "utf8");
  assert.match(card, /<InlineText text=\{item\.value\} \/>/);
  assert.match(card, /<InlineText text=\{quest\.line\} \/>/);
});

test("quests and items keep their order", () => {
  assert.deepEqual(
    now.quests.map((q) => q.title),
    ["Critiquing", "Fitness", "Japanese"],
  );
  assert.deepEqual(
    now.items.map((i) => i.label),
    ["Watching", "Seeking", "Building"],
  );
});

test("a quest without a colour takes the palette colour for its position", () => {
  assert.equal(questColor({ title: "x", line: "y" }, 1), "#e8b860");
  assert.equal(questColor({ title: "x", line: "y" }, NOW_PALETTE.length + 1), "#e8b860");
});

test("a pinned colour wins", () => {
  assert.equal(questColor(now.quests[0], 0), "#a3e635");
});
