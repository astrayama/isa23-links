// Whether the visitor asked for less motion, as a store for useSyncExternalStore. The server
// can't know, so it (and the render that hydrates its HTML) says no; the real answer follows
// in the next render, and so does any change to the setting. framer's useReducedMotion reads
// the media query during hydration instead, so markup that depends on it disagreed with the
// server's and React threw the page away and rebuilt it.

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function reducedMotionSnapshot(): boolean {
  return matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function reducedMotionServerSnapshot(): boolean {
  return false;
}

export function subscribeReducedMotion(onChange: () => void): () => void {
  const query = matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
