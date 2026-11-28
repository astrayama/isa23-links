import localFont from "next/font/local";
import { Playpen_Sans } from "next/font/google";

// Live Sky type, self-hosted from the design system's files (app/fonts/).
// Quiapo Free (Aaron Amar, SIL OFL): the name and the oracle headline only, capitals only.
export const quiapo = localFont({
  src: "./fonts/QuiapoFree.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-quiapo",
  display: "swap",
});

// Glass Antiqua: the tagline, card titles and prompts.
export const glassAntiqua = localFont({
  src: "./fonts/glass-antiqua-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-glass-antiqua",
  display: "swap",
});

// Sora: everything else.
export const sora = localFont({
  src: [
    { path: "./fonts/sora-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/sora-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/sora-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/sora-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/sora-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sora",
  display: "swap",
});

// Discord's "Monkey Bars" display-name font, for the Gummy name.
export const playpen = Playpen_Sans({ subsets: ["latin"], variable: "--font-playpen", display: "swap" });

/** The font variables, for <html className>. */
export const fontVariables = [quiapo, glassAntiqua, sora, playpen].map((font) => font.variable).join(" ");
