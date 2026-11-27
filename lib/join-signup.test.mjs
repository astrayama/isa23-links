import { test } from "node:test";
import assert from "node:assert/strict";
import { JOIN_FOCUS_TTL_MS, requestJoinFocus, takeJoinFocus } from "./join-signup";

// Shop's "Get notified" on a page without the signup goes home; the signup takes focus on arrival.

test("a request made on the way home is taken once when the signup mounts", () => {
  requestJoinFocus(1000);
  assert.equal(takeJoinFocus(1200), true);
  assert.equal(takeJoinFocus(1300), false, "spent, so a later visit home doesn't steal focus");
});

test("no request, no focus", () => {
  assert.equal(takeJoinFocus(5000), false);
});

test("a request that never arrived expires", () => {
  requestJoinFocus(0);
  assert.equal(takeJoinFocus(JOIN_FOCUS_TTL_MS + 1), false);
  assert.equal(JOIN_FOCUS_TTL_MS, 10_000);
});
