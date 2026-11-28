"use client";

import { useSyncExternalStore } from "react";
import { reducedMotionServerSnapshot, reducedMotionSnapshot, subscribeReducedMotion } from "@/lib/reduced-motion";

/**
 * True when the visitor prefers reduced motion. Use this, not framer's useReducedMotion:
 * it says no on the server and while hydrating, so the markup matches the server's, then
 * gives the real answer and follows the setting if it changes.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, reducedMotionServerSnapshot);
}
