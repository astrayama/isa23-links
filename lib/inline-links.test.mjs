// Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseInline } from "./inline-links";

test("a markdown link splits into text, link, text", () => {
  assert.deepEqual(parseInline("see [VisionQuest](https://reviews.screenseiji.com/series/visionquest)."), [
    { text: "see " },
    { text: "VisionQuest", href: "https://reviews.screenseiji.com/series/visionquest" },
    { text: "." },
  ]);
});

test("a bare URL drops its trailing period", () => {
  assert.deepEqual(parseInline("read https://reviews.screenseiji.com."), [
    { text: "read " },
    { text: "https://reviews.screenseiji.com", href: "https://reviews.screenseiji.com" },
    { text: "." },
  ]);
});

test("a non-http link stays plain text", () => {
  assert.deepEqual(parseInline("[x](ftp://a)"), [{ text: "x" }]);
});

test("Japanese text with no links passes through", () => {
  assert.deepEqual(parseInline("できます."), [{ text: "できます." }]);
});
