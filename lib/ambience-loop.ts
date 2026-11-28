// The maths behind the Ambience loop (components/live-sky/ambience.tsx): the track plays
// back to back, each copy starting one crossfade before the last one ends, with an
// equal-power fade across the overlap so the seam never dips or clicks.

/** Seconds of overlap at each seam: 3s, but at most a quarter of a short track. */
export function crossfadeFor(duration: number): number {
  return Math.min(3, duration / 4);
}

/**
 * The start times to schedule now: every start from `next` up to `until` (the look-ahead
 * horizon), each `duration - crossfade` after the last. Returns the first start left over.
 */
export function segmentsUntil(next: number, duration: number, crossfade: number, until: number) {
  const step = duration - crossfade;
  const starts: number[] = [];
  let t = next;
  while (t <= until) {
    starts.push(t);
    t += step;
  }
  return { starts, next: t };
}

/** Equal-power gain curves for one seam (sine in, cosine out), `points` samples long. */
export function fadeCurves(points = 64) {
  const fadeIn = new Float32Array(points);
  const fadeOut = new Float32Array(points);
  for (let k = 0; k < points; k++) {
    const x = (k / (points - 1)) * (Math.PI / 2);
    fadeIn[k] = Math.sin(x);
    fadeOut[k] = Math.cos(x);
  }
  return { fadeIn, fadeOut };
}
