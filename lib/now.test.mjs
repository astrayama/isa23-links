// Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { NOW_PALETTE, now, questColor } from "./now";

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
