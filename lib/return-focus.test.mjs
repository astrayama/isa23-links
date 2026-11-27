import { test } from "node:test";
import assert from "node:assert/strict";
import { createReturnFocus } from "./return-focus";

const el = (name, isConnected = true) => ({ name, isConnected, focus() {} });

test("closing hands back the element that had focus when the sheet opened", () => {
  const rf = createReturnFocus();
  const contact = el("dock contact");
  rf.opened(contact, false);
  assert.equal(rf.closed(false), contact);
});

test("a sheet opened from inside another sheet keeps the first opener", () => {
  const rf = createReturnFocus();
  const ask = el("ask for access");
  rf.opened(ask, false); // the access sheet
  rf.opened(el("ask by email, inside the access sheet"), true); // it opens contact
  assert.equal(rf.closed(true), null, "the access sheet closing under contact leaves focus alone");
  assert.equal(rf.closed(false), ask, "contact closing goes back to the Ask button");
});

test("a close after something else took focus leaves it there, once", () => {
  const rf = createReturnFocus();
  rf.opened(el("shop"), false);
  // Get notified focuses the Join email field before the sheet has finished leaving.
  assert.equal(rf.closed(false, true), null);
  assert.equal(rf.closed(false), null, "the opener is spent, not saved for later");
});

test("an opener that left the page is not handed back", () => {
  const rf = createReturnFocus();
  rf.opened(el("gone", false), false);
  assert.equal(rf.closed(false), null);
});

test("each opener is handed back once", () => {
  const rf = createReturnFocus();
  rf.opened(el("shop"), false);
  rf.closed(false);
  assert.equal(rf.closed(false), null);
});
