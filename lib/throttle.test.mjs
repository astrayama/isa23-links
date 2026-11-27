import { test } from "node:test";
import assert from "node:assert/strict";
import { createThrottle, parseUnlockBody } from "./rate-limit";

test("a throttle lets one request through per window per visitor", () => {
  const t = createThrottle(10_000);
  assert.equal(t.allow("a", 0), true);
  assert.equal(t.allow("a", 5_000), false);
  assert.equal(t.allow("b", 5_000), true, "other visitors aren't affected");
  assert.equal(t.allow("a", 10_001), true);
});

test("a throttle forgets visitors whose window has passed", () => {
  const t = createThrottle(1_000);
  for (let i = 0; i < 50; i++) t.allow(`ip${i}`, 0);
  t.allow("late", 5_000);
  assert.equal(t.size(), 1);
});

test("an unlock body must be two short strings", () => {
  assert.deepEqual(parseUnlockBody({ passcode: "x", key: "projects" }), { passcode: "x", key: "projects" });
  for (const bad of [null, 5, "s", [], {}, { passcode: "x" }, { passcode: 1, key: "k" }, { passcode: "x".repeat(201), key: "k" }, { passcode: "", key: "k" }]) {
    assert.equal(parseUnlockBody(bad), null, JSON.stringify(bad));
  }
});
