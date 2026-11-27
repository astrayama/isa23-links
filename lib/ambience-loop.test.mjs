import { test } from "node:test";
import assert from "node:assert/strict";
import { crossfadeFor, fadeCurves, segmentsUntil } from "./ambience-loop";

test("each loop starts one crossfade before the previous one ends", () => {
  const { starts, next } = segmentsUntil(10, 180, 3, 400);
  assert.deepEqual(starts, [10, 187, 364]);
  assert.equal(next, 541);
});

test("nothing is scheduled until the next start is inside the look-ahead window", () => {
  assert.deepEqual(segmentsUntil(187, 180, 3, 186.9), { starts: [], next: 187 });
});

test("the crossfade is 3 seconds, but never more than a quarter of a short track", () => {
  assert.equal(crossfadeFor(180), 3);
  assert.equal(crossfadeFor(8), 2);
});

test("the seam is equal power: fade-in squared plus fade-out squared stays 1", () => {
  const { fadeIn, fadeOut } = fadeCurves(65);
  assert.equal(fadeIn.length, 65);
  assert.equal(fadeIn[0], 0);
  assert.equal(fadeOut.at(-1) < 1e-9, true);
  for (let k = 0; k < fadeIn.length; k++) {
    assert.ok(Math.abs(fadeIn[k] ** 2 + fadeOut[k] ** 2 - 1) < 1e-6, `sample ${k}`);
  }
});
