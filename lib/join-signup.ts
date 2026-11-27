// Shop's "Get notified" leads to the "Join the journey" signup, which lives on the home page.
// On any other page it goes home first, leaving a one-time request that the signup takes
// when it mounts. The request expires, so a navigation that never arrived can't make a
// later visit home steal focus.

import { REDUCED_MOTION_QUERY } from "./reduced-motion";

export const JOIN_FOCUS_TTL_MS = 10_000;

let requestedAt: number | null = null;

export function requestJoinFocus(now = Date.now()): void {
  requestedAt = now;
}

/** True once for a fresh request; the request is spent either way. */
export function takeJoinFocus(now = Date.now()): boolean {
  const at = requestedAt;
  requestedAt = null;
  return at !== null && now - at <= JOIN_FOCUS_TTL_MS;
}

/** Bring the signup into view and put the cursor in its email field. */
export function focusJoin(): void {
  const reduce = matchMedia(REDUCED_MOTION_QUERY).matches;
  document.getElementById("join")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  document.getElementById("join-email")?.focus({ preventScroll: true });
}
