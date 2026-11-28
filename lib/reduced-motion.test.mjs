import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  REDUCED_MOTION_QUERY,
  reducedMotionServerSnapshot,
  reducedMotionSnapshot,
  subscribeReducedMotion,
} from "./reduced-motion";

// A stand-in for window.matchMedia: one media query list whose answer the test controls.
function stubMatchMedia(matches) {
  const state = { matches, queries: [], listeners: new Set() };
  const list = {
    get matches() {
      return state.matches;
    },
    addEventListener(type, fn) {
      if (type === "change") state.listeners.add(fn);
    },
    removeEventListener(type, fn) {
      if (type === "change") state.listeners.delete(fn);
    },
  };
  globalThis.matchMedia = (query) => {
    state.queries.push(query);
    return list;
  };
  return state;
}

afterEach(() => {
  delete globalThis.matchMedia;
});

test("the server snapshot says motion is fine, even for a visitor who asked for less", () => {
  // The hydrating render uses this, so it has to agree with what the server rendered.
  stubMatchMedia(true);
  assert.equal(reducedMotionServerSnapshot(), false);
});

test("the client snapshot reads prefers-reduced-motion: reduce", () => {
  const media = stubMatchMedia(true);
  assert.equal(reducedMotionSnapshot(), true);
  assert.deepEqual(media.queries, [REDUCED_MOTION_QUERY]);
  assert.equal(REDUCED_MOTION_QUERY, "(prefers-reduced-motion: reduce)");
  media.matches = false;
  assert.equal(reducedMotionSnapshot(), false);
});

test("a change to the setting reaches a subscriber until it unsubscribes", () => {
  const media = stubMatchMedia(false);
  let calls = 0;
  const unsubscribe = subscribeReducedMotion(() => calls++);
  assert.equal(media.listeners.size, 1);
  media.listeners.forEach((fn) => fn());
  assert.equal(calls, 1);
  unsubscribe();
  assert.equal(media.listeners.size, 0);
});

// framer's useReducedMotion reads the media query during hydration, so any markup that
// depends on it disagrees with the server's and React throws the whole page away.
test("no component takes useReducedMotion from framer-motion", () => {
  const files = readdirSync("components", { recursive: true })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => join("components", f));
  const offenders = files.filter((file) => {
    const source = readFileSync(file, "utf8");
    return [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']framer-motion["']/g)].some(([, names]) =>
      /\buseReducedMotion\b/.test(names),
    );
  });
  assert.deepEqual(offenders, [], `framer's useReducedMotion in ${offenders.join(", ")}`);
});
