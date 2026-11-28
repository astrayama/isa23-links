import type { Config } from "tailwindcss";

// Live Sky styles itself (app/live-sky/). Tailwind supplies the base reset, a few
// utilities (sr-only) and font-sans for the toaster.
export default {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
      },
    },
  },
  plugins: [],
} satisfies Config;
