import type { Metadata } from "next";
// Live Sky first so Tailwind utilities (in globals.css) can still adjust components.
import "./live-sky/tokens.css";
import "./live-sky/components.css";
import "./live-sky/motion.css";
import "./live-sky/pages.css";
import "./globals.css";
import { fontVariables } from "./fonts";
import { site } from "@/lib/site";
import { skyInitScript } from "@/lib/sky";
import { SkyBackdrop, SkyProvider } from "@/components/live-sky/sky";
import { PresenceProvider } from "@/components/live-sky/presence";
import { SheetsProvider } from "@/components/sheets";
import { Dock } from "@/components/live-sky/dock";
import { AmbienceProvider } from "@/components/live-sky/ambience";
import { RevealObserver } from "@/components/live-sky/reveal";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "isa23's link hub — spirituality, science & story",
    template: "%s · isa23",
  },
  description:
    "Link hub for isa23 (Screen Sage, Omniversal Seeker): podcast, software, photography, book, and social profiles. Where spirituality, science, and story collide.",
  keywords: ["isa23", "Screen Sage", "Omniversal Seeker", "Seeker's Soliloquy"],
  authors: [{ name: "isa23" }],
  openGraph: {
    type: "website",
    title: "isa23's link hub",
    description:
      "Where spirituality, science, and story collide. Podcast, software, photography, and more.",
    url: site.url,
    siteName: "isa23",
  },
  twitter: {
    card: "summary_large_image",
    title: "isa23's link hub",
    description: "Where spirituality, science, and story collide.",
  },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // data-theme="midday" is the fallback; the inline script paints the visitor's real sky
  // (and adds the `js` class) before first paint. See lib/sky.ts.
  return (
    <html lang="en" data-theme="midday" className={fontVariables} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: skyInitScript() }} />
        <SkyProvider>
          <PresenceProvider userId={site.discord.userId}>
            <AmbienceProvider src={site.ambienceSrc}>
              <SheetsProvider>
                <SkyBackdrop />
                {children}
                <RevealObserver />
                <Dock />
                <Toaster />
              </SheetsProvider>
            </AmbienceProvider>
          </PresenceProvider>
        </SkyProvider>
        <Analytics />
      </body>
    </html>
  );
}
