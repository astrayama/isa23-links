import type { CSSProperties } from "react";

/** The `--i` stagger index for an `ls-reveal` element (see RevealObserver). */
export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
