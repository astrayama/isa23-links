import type { IconName } from "@/components/live-sky/icons";
import { site, storeLink } from "./site";

/** The private links: each one asks for access instead of opening. */
export type LockedLink = { key: string; label: string; icon: IconName; hint: string };
export const lockedLinks: LockedLink[] = [
  { key: "instagram", label: "Personal Instagram", icon: "brand-instagram", hint: "my private account" },
  { key: "projects", label: "Projects", icon: "sparkles", hint: "hackathons & devpost" },
  { key: "personal-website", label: "Personal Website", icon: "globe", hint: "portfolio" },
];

export type IconLink = { label: string; href: string; icon: IconName; external?: boolean };

/** The round social buttons under the bio. */
export const socials: IconLink[] = [
  { label: "YouTube", href: site.screenSage.youtube, icon: "brand-youtube", external: true },
  { label: "TikTok", href: site.screenSage.tiktok, icon: "brand-tiktok", external: true },
  { label: "Instagram", href: site.screenSage.instagram, icon: "brand-instagram", external: true },
  { label: "Ko-fi", href: site.screenSage.kofi, icon: "brand-kofi", external: true },
];

/** The full-width link buttons, in order. */
export const linkRows: IconLink[] = [
  { label: "Screen Sage website", href: site.screenSage.website, icon: "globe", external: true },
  { label: "Screen Sage shop", href: storeLink("link-row"), icon: "shopping-bag", external: true },
  { label: "Software", href: "/software", icon: "sparkles" },
  { label: "Photography album", href: "/photo-album", icon: "image" },
  { label: site.equation, href: "/equation", icon: "infinity" },
];
