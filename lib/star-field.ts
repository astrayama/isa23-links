// The night sky's three star layers. Each is a tile of scattered stars, drawn once into
// public/img/stars-<name>.svg by `npm run stars` and repeated by components.css. The tiles
// are large and different sizes, so the eye never finds the repeat; a seeded random keeps
// the field the same on every build.

export type StarLayer = {
  name: "a" | "b" | "c";
  /** Tile width and height, in CSS pixels. */
  size: number;
  count: number;
  seed: number;
  /** Radius and opacity ranges; most stars sit at the low end, a few at the high end. */
  r: readonly [number, number];
  a: readonly [number, number];
  /** No two stars closer than this. */
  spacing: number;
  /** Kept clear at the tile's edges, so no star (or its glow) is cut at a seam. */
  margin: number;
  /** A soft halo behind each star, for the few bright ones. */
  glow?: boolean;
};

export type Star = { x: number; y: number; r: number; a: number };

export const STAR_LAYERS: readonly StarLayer[] = [
  // The main field.
  { name: "a", size: 640, count: 150, seed: 23, r: [0.6, 1.15], a: [0.5, 0.9], spacing: 14, margin: 3 },
  // Faint dust between them.
  { name: "b", size: 512, count: 150, seed: 1023, r: [0.45, 0.8], a: [0.22, 0.5], spacing: 10, margin: 3 },
  // A few bright ones.
  { name: "c", size: 832, count: 48, seed: 2323, r: [1, 1.5], a: [0.7, 1], spacing: 48, margin: 6, glow: true },
];

/** mulberry32: a small, fast seeded random in [0, 1). */
function seeded(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places;
const lerp = ([lo, hi]: readonly [number, number], t: number) => lo + (hi - lo) * t;

/** The layer's stars: random places, none too close, sizes and brightness skewed dim. */
export function starField(layer: StarLayer): Star[] {
  const rand = seeded(layer.seed);
  const span = layer.size - 2 * layer.margin;
  const stars: Star[] = [];
  for (let tries = 0; stars.length < layer.count && tries < layer.count * 500; tries++) {
    const x = round(layer.margin + rand() * span, 1);
    const y = round(layer.margin + rand() * span, 1);
    if (stars.some((s) => Math.hypot(s.x - x, s.y - y) < layer.spacing)) continue;
    const t = rand() ** 1.6;
    stars.push({ x, y, r: round(lerp(layer.r, t), 2), a: round(lerp(layer.a, t), 2) });
  }
  return stars;
}

/** Where the layer's tile is served from. */
export function starFile(layer: StarLayer): string {
  return `/img/stars-${layer.name}.svg`;
}

/** The layer's tile as an SVG document. */
export function starSvg(layer: StarLayer): string {
  const { size } = layer;
  const circles = starField(layer).flatMap(({ x, y, r, a }) => [
    ...(layer.glow ? [`<circle cx="${x}" cy="${y}" r="${round(r * 3, 2)}" fill-opacity="${round(a * 0.12, 3)}"/>`] : []),
    `<circle cx="${x}" cy="${y}" r="${r}" fill-opacity="${a}"/>`,
  ]);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<g fill="#fff">`,
    ...circles,
    `</g>`,
    `</svg>`,
    "",
  ].join("\n");
}
