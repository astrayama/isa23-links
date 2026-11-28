import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STAR_LAYERS, starField, starSvg, starFile } from "./star-field";

// The night sky's stars used to be one dot per layer repeated on a small fixed grid
// (53 × 61 px and so on), so they sat in visible rows and columns. Each layer is now a
// large tile of scattered stars, drawn once into public/img/stars-<name>.svg.

/** Each star's distance to its nearest neighbour. */
function nearest(stars) {
  return stars.map((s, i) =>
    Math.min(...stars.filter((_, j) => j !== i).map((o) => Math.hypot(s.x - o.x, s.y - o.y))),
  );
}

test("three layers, each its own tile size", () => {
  assert.deepEqual(STAR_LAYERS.map((l) => l.name), ["a", "b", "c"]);
  assert.equal(new Set(STAR_LAYERS.map((l) => l.size)).size, 3, "same-size tiles would repeat together");
  for (const layer of STAR_LAYERS) assert.ok(layer.size >= 480, `layer ${layer.name} tile is too small to hide its repeat`);
});

test("the same field every time, so the sky never reshuffles", () => {
  for (const layer of STAR_LAYERS) assert.deepEqual(starField(layer), starField(layer));
});

test("every layer gets its full count, inside the tile's margin, never crowded", () => {
  for (const layer of STAR_LAYERS) {
    const stars = starField(layer);
    assert.equal(stars.length, layer.count, `layer ${layer.name}`);
    for (const s of stars) {
      assert.ok(s.x >= layer.margin && s.x <= layer.size - layer.margin, `x ${s.x} in layer ${layer.name}`);
      assert.ok(s.y >= layer.margin && s.y <= layer.size - layer.margin, `y ${s.y} in layer ${layer.name}`);
    }
    assert.ok(Math.min(...nearest(stars)) >= layer.spacing, `layer ${layer.name} has stars closer than ${layer.spacing}px`);
  }
});

test("scattered, not a grid", () => {
  for (const layer of STAR_LAYERS) {
    const stars = starField(layer);
    // On a grid every star is the same distance from its nearest neighbour.
    const d = nearest(stars);
    const mean = d.reduce((a, b) => a + b, 0) / d.length;
    const spread = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length) / mean;
    assert.ok(spread > 0.2, `layer ${layer.name} nearest-neighbour spread ${spread.toFixed(2)}`);
    // And no shared rows or columns.
    const columns = new Set(stars.map((s) => Math.round(s.x)));
    const rows = new Set(stars.map((s) => Math.round(s.y)));
    assert.ok(columns.size > stars.length * 0.8 && rows.size > stars.length * 0.8, `layer ${layer.name} lines up`);
  }
});

test("stars vary in size and brightness", () => {
  for (const layer of STAR_LAYERS) {
    const stars = starField(layer);
    assert.ok(new Set(stars.map((s) => s.r)).size > 10, `layer ${layer.name} sizes`);
    assert.ok(new Set(stars.map((s) => s.a)).size > 10, `layer ${layer.name} brightness`);
  }
});

test("the committed SVGs are the generated fields (npm run stars)", () => {
  for (const layer of STAR_LAYERS) {
    assert.equal(readFileSync(`public${starFile(layer)}`, "utf8"), starSvg(layer), `public${starFile(layer)} is stale`);
  }
});

test("each star layer draws its SVG tile at its own size", () => {
  const css = readFileSync("app/live-sky/components.css", "utf8");
  for (const layer of STAR_LAYERS) {
    const rule = css.match(new RegExp(`^\\.ls-stars--${layer.name}::before \\{[^}]*\\}`, "m"))?.[0] ?? "";
    assert.ok(rule, `no .ls-stars--${layer.name}::before rule`);
    assert.ok(rule.includes(`url(${starFile(layer)})`), `.ls-stars--${layer.name} doesn't use ${starFile(layer)}`);
    assert.ok(rule.includes(`${layer.size}px ${layer.size}px`), `.ls-stars--${layer.name} isn't drawn at ${layer.size}px`);
    assert.ok(!rule.includes("radial-gradient"), `.ls-stars--${layer.name} still repeats a single dot`);
  }
});
