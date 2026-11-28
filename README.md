# isa23 · link hub

A self-contained **Next.js (App Router)** rebuild of [isa23.lovable.app](https://isa23.lovable.app) — the cosmic-pastel link hub for **isa23** (Screen Sage / Omniversal Seeker). Where spirituality, science, and story collide. 🕉️⚛️💟

## What's inside

Designed in **Live Sky** (the design system's notes are in `docs/live-sky/`): one calm column of frosted glass over a cloud sky that follows the visitor's own clock.

- **Home**, in order: the profile header (live Discord avatar and status, socials, share), the **Daily Oracle** (tap to draw today's card), **Now**, **Join the journey** (email signup), the Anicca app, the podcast, the link rows, the Discord card, the private links, and the footer with **Sky** and **Ambience**. A floating dock sits over every page: Tarot, Discord, Contact, Shop. Private links open an "Ask for access" sheet (ask by email, or enter a passcode); the podcast player, contact form and the Shop (coming soon on Shopify) open in bottom sheets.
- **/software**: a filterable gallery of the apps (journaling · mood · tarot · goals · neurodiversity · forecasting · writing).
- **/photo-album**: the photos in balanced columns, with a viewer you can step through by keyboard.
- **/equation**: the essay behind 0 = 1 = ∞.
- **/unpublished-book**: *The Architecture of Life*. Reachable by URL; not linked from home.

### The sky

The sky has four phases, `midday`, `sunrise`, `sunset` and `night`, set as `data-theme` on `<html>`:

- **How the phase is picked:** from the visitor's own sunrise and sunset. `lib/sky.ts` works them out from their time zone.
- **First paint:** a small script in `<head>` sets the phase before anything draws, so there's no flash.
- **Changing phase:** the page keeps time and cross-fades the sky when the phase changes.
- **Sky choice:** under the footer, **Sky** picks Auto, Dawn (always midday) or Dusk (always night). The choice is remembered in `localStorage` (`isa-sky`).

Motion is a *living sky*. The sun or moon breathes, stars twinkle at night and the odd shooting star crosses, but the clouds never move. Cards rise in as they scroll into view, the oracle card flips on a spring, and sheets slide up. Everything respects `prefers-reduced-motion`, and the page reads fine with JavaScript off.

### Ambience

**Ambience** in the footer plays "Under a Silent Sky" (`public/audio/ambience.m4a`), a soprano sax piece made with Gemini. Details:

- **Loading:** the track downloads only on the first tap.
- **Fades:** it fades in over 2 s and out over 1.2 s.
- **Looping:** it loops on a 3 s equal-power cross-fade, so the seam never clicks (`lib/ambience-loop.ts`, `components/live-sky/ambience.tsx`).
- **Replacing the track:** drop in a new file and point `site.ambienceSrc` at it.

## Tech

Next.js 16 · React 19 · TypeScript · Radix Dialog · framer-motion · Resend · Zod, with Tailwind CSS v3 for the base reset only. Live Sky's own CSS is in `app/live-sky/` (tokens, components, motion, pages). Fully accessible (focus states, `prefers-reduced-motion`) and SEO-ready (per-route metadata, JSON-LD, dynamic OG image).

## Develop

```bash
npm install
cp .env.example .env.local   # then fill in your values
npm run dev                  # http://localhost:3000
npm test                     # unit tests (lib/**/*.test.mjs)
npm run build && npm start   # production
```

## Environment variables

See `.env.example`. Summary:

| Var | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Email for the contact form + newsletter (https://resend.com) |
| `CONTACT_TO_EMAIL` | Where contact messages are delivered |
| `RESEND_AUDIENCE_ID` | _(optional)_ Resend Audience to collect subscribers |
| `CONTACT_FROM` | _(optional)_ verified sender address |
| `UNLOCK_PASSCODE` | Passcode that unlocks the private links — **change this** |
| `LINK_INSTAGRAM` / `LINK_PROJECTS` / `LINK_PERSONAL_SITE` | Targets for the gated links (kept server-side) |
| `GITHUB_TOKEN` | _(optional)_ lifts GitHub's rate limit for the "As of" date lookup |

`.env.local` is gitignored. On Vercel, set these in **Project → Settings → Environment Variables**.

## Editing content

Almost everything lives in `lib/` so you rarely touch components:

- `lib/site.ts`: name, tagline, bio, the tarot booking link, the podcast, Discord, socials, the ambience track
- `lib/links.ts`: the social buttons, the link rows and the private links (each with a Live Sky icon from `components/live-sky/icons.tsx`)
- `lib/apps.ts`: the software gallery (names, blurbs, tags, icon)
- `lib/oracle.ts`: the Daily Oracle deck
- `lib/now.ts`: the Now card. Holds the quests (a title, one line that may hold `[text](url)` links, an optional link and dot colour) and the Watching / Seeking / Building rows. The "As of" date is this file's last commit, read from GitHub (`lib/now-updated.ts`), so there's no date to edit.
- `lib/photos.ts`: photo album collections and captions

New icons go in `components/live-sky/icons.tsx` (Lucide line icons at 1.75 stroke, Simple Icons for brand marks; sources in `docs/live-sky/icons.md`).

## Notes

- **Discord presence (avatar dot, status, activity):**
  - It's live from Lanyard's WebSocket, and falls back to polling the REST API if the socket drops.
  - Profile art, the display-name style (font and effect, such as the moving Gummy name) and server counts come from Discord's public invite endpoint, cached for an hour.
- **The passcode unlock:** it uses a timing-safe compare with per-IP lockout (`lib/rate-limit.ts`). The target URLs never reach the client bundle.
- **Fonts:** self-hosted in `app/fonts/` (Quiapo Free for the name, Glass Antiqua for titles, Sora for everything else). The Gummy name uses Playpen Sans.
- **Blur prefixes:** don't hand-write `-webkit-backdrop-filter`. Autoprefixer adds it, and writing it yourself makes the build drop the unprefixed one, which Chrome needs (`lib/live-sky-css.test.mjs` checks this).
