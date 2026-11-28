import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The Live Sky stylesheets, as written (before autoprefixer and Turbopack's CSS pass).
const SHEETS = ["app/live-sky/components.css", "app/live-sky/pages.css", "app/live-sky/motion.css", "app/live-sky/tokens.css"];

// Turbopack's CSS pass keeps only the last of `backdrop-filter` and `-webkit-backdrop-filter`
// when a rule writes the unprefixed one first, and Chrome ignores the prefixed one, so the
// glass lost its blur. Autoprefixer adds the prefix on its own, so the sheets never write it.
test("no Live Sky rule writes -webkit-backdrop-filter by hand", () => {
  for (const sheet of SHEETS) {
    const css = readFileSync(sheet, "utf8");
    const lines = css.split("\n").flatMap((line, n) => (line.includes("-webkit-backdrop-filter") ? [`${sheet}:${n + 1}`] : []));
    assert.deepEqual(lines, [], `hand-written -webkit-backdrop-filter at ${lines.join(", ")}`);
  }
});

// A bare URL in lib/now.ts (parseInline links it) or any other unbroken token has to wrap
// inside its card; otherwise it pushes the page sideways and phones zoom out to fit it.
test("card text breaks long unbroken tokens", () => {
  const css = readFileSync("app/live-sky/components.css", "utf8");
  const rule = css.match(/^\.ls-card \{[^}]*\}/m)?.[0] ?? "";
  assert.ok(rule, "no .ls-card rule found");
  assert.match(rule, /overflow-wrap:\s*anywhere/);
});
