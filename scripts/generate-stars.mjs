// Draws the night sky's star tiles into public/img/stars-<name>.svg. Run with `npm run stars`
// after changing STAR_LAYERS in lib/star-field.ts; lib/star-field.test.mjs fails until you do.
import { writeFileSync } from "node:fs";
import { STAR_LAYERS, starFile, starSvg } from "../lib/star-field";

for (const layer of STAR_LAYERS) {
  const path = `public${starFile(layer)}`;
  writeFileSync(path, starSvg(layer));
  console.log(`wrote ${path}`);
}
