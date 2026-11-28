# Live Sky redesign, with motion

**Date:** 2026-11-26 · **Branch:** `claude/website-redesign-motion-cfcc26` · **Status:** draft for approval

## Intent

Rebuild isa23-links (the link-in-bio site at isa23-links.vercel.app) in the **isa23 Live Sky** design system and its mockups, replacing Prism Glass. Live Sky is one calm column of frosted glass over a cloud sky whose tint follows the visitor's own clock. Isa also asked for smooth, intuitive motion design and graphics on top of it.

The page has two jobs, in this order (from the design system):

1. Get people to **book a tarot reading** (the Daily Oracle card leads into Book; Tarot is first in the dock).
2. Get them to **follow along** (the Now card and the Join the journey email signup).

Everything else supports those two.

### Source material

The design system and mockups live outside the repo (Isa's Downloads). Copy what the build needs into the repo:

- `isa23 Live Sky.zip`: `README.md` (the page contract), `tokens.css` / `tokens.json`, `components/bundle.css` (every `ls-*` class), one `README.md` and `preview.html` per component, the fonts, and the assets (cloud image, Anicca icon, podcast cover, avatar placeholder, 23 icons).
- `isa23 Live Sky mockups-png.zip`: a full midday page plus the top of the page at night (3 a.m.), sunrise (7 a.m.), midday (1 p.m.) and sunset (5:20 p.m.).

The design system's README and component READMEs are the spec for anything this document doesn't override. Where this document and the kit disagree, this document wins: those places are called out as **Override**.

## Goals

- The home page matches the mockups in all four sky phases at 390px wide: same order, copy, type, colour, glass and spacing.
- The sky phase follows the visitor's local time with no flash of the wrong theme on load.
- "Living sky" motion (Isa's choice): an ambient sky plus responsive interaction motion, all calm, none of it in the way of reading or tapping.
- The four subpages and the 404 page look like the same site.
- Everything that works today keeps working: the email signup, contact, the passcode unlock, live Discord presence, analytics.

## Non-goals

- No new backend. `/api/subscribe`, `/api/contact` and `/api/unlock` stay as they are.
- No content rewrite beyond what this document names (the new `lib/now.ts`, link targets, the Anicca card).
- No change to the subpages' content or information structure, only their look.
- The shop stays "coming soon"; no Shopify integration.

## Anti-goals (would make this a failure even if it works)

- Motion that competes with the content: anything that loops on a card, button or text. Two exceptions: the one-time Book shimmer described below, and Isa's Discord name, which keeps its Gummy loop.
- Moving clouds. The design system forbids it, and Isa kept that rule.
- A flash of midday before the night sky (or any wrong phase) on load.
- Content that's invisible without JavaScript (hidden entrance states must not apply when JS doesn't run).
- Brand colours on social marks, or white text on pink.
- Discord appearing anywhere except its card and the dock.

## Decisions made with Isa

| Topic | Decision |
|---|---|
| Motion | **Living sky** (Override: the kit says only the tint moves). Details under Motion. Clouds still never move. |
| Now card source | **Hand-written quests in `lib/now.ts`**, as the design system says. The live side-quests feed from screenseiji is dropped, and the old "never copy quest text into this repo" rule goes with it. |
| `lib/now.ts` content | The design system's example, word for word, with the side-quests file's dot colours (below). |
| Subpages | Restyled in Live Sky: same sky, glass, type and dock; layouts and content stay. `/unpublished-book` stays reachable by URL; the home page no longer links to it. |
| Ambience audio | **Gemini generates the audio** in Isa's Chrome, as a step of this build: a slow soprano-sax melody, with viola or string quartet as the fallback. Downloaded into the repo only after Isa approves the file name and size, and kept only after she approves the sound. **The redesign doesn't ship until a track is approved.** |
| Discord name | **Gummy, always moving**, exactly as today: Playpen Sans, Isa's profile colours, the endless squash-and-stretch (stopped under reduced motion, as today). (Override: the mockup shows plain Sora.) |
| Emoji | **The kit's no-emoji rule is dropped.** Use emoji where they fit. Live Discord presence keeps custom-status emoji. |
| Discord presence | Everything live today stays, restyled: status with platforms, custom status (with its emoji), the current activity, and "Listening to …" with album art. |
| Private "Ask" | Opens the access sheet restyled in Live Sky, with **Ask by email** (opens Contact) and the **passcode** unlock. (Override: the kit says Ask opens Contact directly.) |
| Podcast play button | Opens the Spotify player sheet (the embed of the latest episodes). The Spotify, Apple and YouTube chips link out. |
| Approach | Port the kit's CSS and components directly (below). |

## Approaches considered

1. **Port the kit directly (chosen).** `tokens.css` and `bundle.css` become the site stylesheet; each kit component becomes a React component fed by the existing `lib/` data and backends. Ambient sky motion in CSS; interaction motion in framer-motion (already a dependency). The subpages swap Prism pieces for Live Sky ones. Chosen because the kit already encodes every value in the mockups, so fidelity is cheapest and least likely to drift.
2. **Rewrite the kit as Tailwind utilities.** Rejected: about 200 hand-tuned values to re-translate, with real risk of drifting from the mockups, for no user-visible gain.
3. **Restyle Prism Glass in place.** Rejected: Prism's island, glass-light and coloured-tile system would fight the new look, and nearly every component changes anyway.

## Design

### Page order (home)

One column, `space-4` (14px) between pieces, cards 354px wide inside 18px gutters, `page-top` 64px and `page-bottom` 150px:

1. **ProfileHeader:** live Discord avatar, ISA23 (Quiapo), `@isa23_` with the live server tag (Discord badge image + tag text, as the Discord card shows it today), tagline, bio, social circles (YouTube, TikTok, Instagram, Ko-fi: the Screen Sage accounts in `lib/site.ts`), and the share button pinned top right.
2. **OracleCard:** "Draw your card", then "Want the full reading?", "Written, video or live · from $10" and **Book** → `https://www.screenseiji.com/tarot`.
3. **NowCard:** quests from `lib/now.ts`, then Watching, Seeking, Building, then "As of …" (last commit date of `lib/now.ts`, as today). "View all quests" → `https://www.screenseiji.com/side-quests`.
4. **JourneyCard:** inline email field with the pink arrow, posting to `/api/subscribe`.
5. **AppCard:** Anicca, with the content from the kit's AppCard README (label "Chakra tracker · iPhone", chips "Free to start" and "Mood & energy journal", button "Get Anicca on iPhone" → `https://apps.apple.com/us/app/anicca-chakra-tracker/id6832098125`).
6. **PodcastCard:** Seeker's Soliloquy, "latest episodes", play button (opens the Spotify sheet), chips Spotify / Apple / YouTube.
7. **LinkRow × 4:** Screen Sage website → `https://www.screenseiji.com`; Software → `/software`; Photography album → `/photo-album`; 0 = 1 = ∞ → `/equation`.
8. **DiscordCard:** live banner, avatar with decoration, display name in its Discord name style (Gummy, always moving), nameplate, server tag, live presence (status and platforms, as in "Online · on web"; custom status with emoji; current activity; "Listening to …" with album art), and the server row with Join.
9. **PrivateList:** Personal Instagram, Projects, Personal Website, each with Ask; the note "Some links are locked for privacy and safety. Feel free to ask me for access!" inside the card.
10. **FooterControls:** Sky (Auto, Dawn, Dusk), Ambience, and the sign-off "⟡ made with cosmic energy by isa23 ⟡" on the sky.
11. **Dock**, fixed: Tarot (pink) → screenseiji.com/tarot, Discord → invite, Contact → contact sheet, Shop → the "coming soon" sheet.

**Removed from the site:** the Dynamic Island (the online pill), the glass light, the Writing widget, the book row, the meta chips, the Screen Sage app shelf, the Explore/Private/Connect list groups, the dock's Podcast button, and the Journey sheet (the signup is inline now).

### `lib/now.ts`

Replace the file with this shape and content:

```ts
export type NowQuest = { title: string; line: string; link?: string; color?: string };
export type NowItem = { label: string; value: string };

export const now: { quests: NowQuest[]; items: NowItem[] } = {
  quests: [ // shown in this order; keep it to 3 or 4
    { title: "Critiquing", line: "Latest reviews: VisionQuest S1E7 and the film Forgotten Island.", link: "https://reviews.screenseiji.com", color: "#a3e635" },
    { title: "Fitness", line: "tbh neglected this month", color: "#f87171" },
    { title: "Japanese", line: "できます.", color: "#e0245e" },
  ],
  items: [
    { label: "Watching", value: "The Remarried Empress | Talkville | Doomsday trailers" },
    { label: "Seeking", value: "kindred spirits + collaborators" },
    { label: "Building", value: "Pantheon" },
  ],
};
```

- `line` may contain `[text](url)` links. Keep the existing `parseInline` for this (move it out of `lib/side-quests/parse.ts` into `lib/inline-links.ts` with its tests).
- A quest without `color` takes a fixed palette colour by position (use the side-quests `FALLBACK_PALETTE` values, in order).
- Delete the rest of `lib/side-quests/` (fetch, parse, their test) and the home page's use of it. Keep the TypeScript test loader (`resolve-ts.mjs`), moved to `lib/test/`, and update the `npm test` script.
- Rewrite the file's header comment: quests are hand-written here, and the As of date still comes from this file's last commit.

### The sky engine

**Phase.** Four themes on `<html data-theme>`: `midday` (also the fallback), `sunrise`, `sunset`, `night`.

- Estimate today's sunrise and sunset for the visitor from their IANA time zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) and today's date. Never ask for location.
- Time zone → approximate coordinates: a compact table of common zones (a representative city per zone). For a zone not in the table, longitude ≈ UTC offset × 15°, latitude 40°, south (−) for zones in a southern-hemisphere list (Australia/, Pacific/Auckland, America/Argentina/, America/Sao_Paulo, America/Santiago, Africa/Johannesburg, and similar).
- Sunrise and sunset by the standard NOAA solar-position formulas.
- `sunrise` runs from 60 minutes before sunrise to 90 minutes after; `sunset` from 90 minutes before sunset to 60 minutes after; `midday` between them; `night` otherwise. If the sun never sets that day, `midday`; if it never rises, `night`.
- Re-check every 5 minutes, and when the tab becomes visible again.

**One function, two callers.** Put the phase computation in one pure, dependency-free function (`lib/sky.ts`), unit-tested with `node --test`. The client hook calls it, and a pre-paint inline script in `<head>` runs the same function serialized with `Function.prototype.toString`, so the first paint is already the right phase and the two can never disagree. The function must not reference anything outside itself, and a test must evaluate the serialized string. The same script adds `class="js"` to `<html>` (used by the entrance motion below).

**Override (Sky control).** The footer's Sky control: Auto (the clock), Dawn (forces `midday`), Dusk (forces `night`). Saved per device under `localStorage` key `isa-sky` (`auto` | `dawn` | `dusk`), read by the pre-paint script. Migrate the old Prism key once: `isa-mood` `dawn` → `dawn`; `dusk`, `twilight` or `cosmos` → `dusk`; then remove `isa-mood`. Storage failures fall back to Auto in memory.

**Layers** (fixed behind content, back to front, per the kit's Sky README): the cloud image (`/img/cosmic-background.jpg`, the kit's file, centre 30%, cover, per-phase filter), the tint gradient, the stars (night), the orb, and the blurred status-bar fade. The Prism `CosmicBackground` (with its pointer parallax on the clouds) is removed.

### Motion

Built on the kit's rule that the cloud image never moves. Ambient sky motion is CSS (cheap and off the main thread); motion that answers the visitor uses framer-motion. All of it respects `prefers-reduced-motion` (see the last table).

**Ambient (the living sky):**

| Motion | Behaviour |
|---|---|
| Phase cross-fade | All theme colour tokens are registered with CSS `@property` and transition over 2 s, so tint, glass and text change together when the phase changes (on the 5-minute check or a tap on Sky). It doesn't animate on first paint: transitions turn on only after load. |
| Orb glide | When the phase changes, the sun or moon glides to its new position and size over 2 s. |
| Orb breathing | The glow and halo swell and settle on a slow loop (about 8 s), a few percent in scale and opacity. |
| Orb parallax | The orb drifts up slowly as the page scrolls (about 0.08 × scroll, capped), so cards slide over it with depth. |
| Twinkling stars | Night only. Three offset layers of the kit's star pattern, each fading on its own 4–7 s cycle, so stars twinkle individually instead of blinking together. |
| Shooting stars | Night only. One thin streak crosses the upper sky in about 1 s, at a random spot and angle every 12–25 s. Paused while the tab is hidden. |

**Interaction:**

| Motion | Behaviour |
|---|---|
| Page entrance | The header pieces and the first cards rise in (about 16px, fading in) with a short stagger. |
| Scroll reveal | Cards below the fold rise in once as they enter the viewport. Hidden start states only apply under `html.js`, so the page is fully visible without JavaScript. |
| Oracle draw | Tapping the card back flips it in 3D on a spring to its face, with a small burst of sparkles from the oracle star. The text column cross-fades from "Draw your card" to the card's name (`serif-title`) and message (`text-body`). After the first draw, the Book button gets **one** shimmer sweep, never repeated. Tapping again turns the card back over. |
| Email signup | On success the field and arrow morph in place (height animates) into one line: "You're in. Check your inbox." Errors show as an inline line under the field (`role="alert"`), not a toast. |
| Presses | Buttons, chips, link rows, social circles and dock buttons scale down slightly on press and spring back; on hover (pointer devices) they lift 1px with a slightly stronger shadow. |
| Sky control | The active pill (`strong-bg`) slides between Auto, Dawn and Dusk. |
| Ambience | The music icon morphs into small animated level bars while it plays. |
| Sheets | The existing bottom-sheet behaviour (slide up on a spring, drag down to close), restyled in Live Sky glass. |
| Shop "Get notified" | Closes the sheet, scrolls smoothly to Join the journey, and focuses the email field. |

**Reduced motion:** no entrance or scroll reveals, no orb breathing or parallax, no shooting stars, stars static, no Book shimmer, no level-bar animation; the oracle flip becomes a quick cross-fade; phase changes are instant (as the kit says); sheets fade instead of sliding. Animated Discord art shows its still frames, as today.

### Ambience audio

- Generating it is a step of this build: drive Gemini in Isa's Chrome to make a slow, calm melody, soprano sax first. If Gemini can't produce a convincing sax, use viola or string quartet instead.
- Before downloading, tell Isa the file name, source and size and wait for her yes. Before keeping it, Isa listens and approves the sound.
- **Ship gate:** the redesign doesn't merge until a track is approved. Today's synthesized drone (`useAmbientSound` in `components/page-settings.tsx`) is deleted once the track is in.
- Save it as `public/audio/ambience.<ext>` (whatever format Gemini gives), ideally under 1.5 MB.
- Play it only after a tap; never autoplay, never fetch it on page load. Fade in over 2 s; fade out over about 1.2 s on the second tap. Loop it with a crossfade of a few seconds at the seam (Web Audio) so the loop point never clicks.
- If the file fails to load, the button reverts and shows nothing alarming.

### Components and files

- **Stylesheet:** the kit's `tokens.css` and `bundle.css` copied into the app (e.g. `app/live-sky/`), with the `/_blob/...` URLs replaced by real asset paths, the `@property` registrations, and the motion CSS. Extra status tokens for idle, do-not-disturb and offline (reuse today's values), since the kit only defines online.
- **Fonts:** Quiapo Free (TTF), Glass Antiqua and Sora 300–700 (woff2) self-hosted with `next/font/local` from the kit's files, exposed as `--font-display`, `--font-serif`, `--font-sans`. Keep Playpen Sans (it renders Isa's Discord name style). Drop Figtree, Nunito and Fraunces.
- **Icons:** the kit's 23 SVGs as inline React components that draw in `currentColor`. A back arrow for subpages is the kit's `arrow-right`, mirrored.
- **Images:** replace `public/img/cosmic-background.jpg` and `public/img/podcast-cover.jpg` with the kit's files; add the Anicca icon resized for a 68px slot at 3× (from the kit's 1 MB, 1024px PNG).
- **Podcast cover:** fetched from Spotify's public oEmbed (`https://open.spotify.com/oembed?url=<show url>`, field `thumbnail_url`), revalidated daily, falling back to the repo's cover.
- **Components** in `components/live-sky/`: Sky, ProfileHeader, OracleCard, NowCard, JourneyCard, AppCard, PodcastCard, LinkRow, DiscordCard, PrivateList, FooterControls, Dock, buttons, Sheet, and the subpage pieces. Reuse the existing logic where it exists (Lanyard presence provider, Discord profile fetch, oracle deck, contact form, access actions, ambient-sound hook) and restyle it.
- **Data:** `lib/site.ts` gains the tarot URL, the side-quests page URL, the Anicca App Store URL, and `screenSage.website` becomes `https://www.screenseiji.com`. `lib/links.ts` holds the four link rows and the three private links (with kit icon names instead of Prism glyphs and tile colours).
- **Oracle deck:** the drawn card's glyph (for example 🧭 or 🪷) sits on the card face, now that emoji are allowed. The data stays.
- **Discord name and presence:** reuse today's name renderer (`DiscordDisplayName`, with the Gummy effect and Playpen) and today's presence lines (`PresenceMeta`), restyled in Live Sky. Make sure the pastel letters stay readable on both light and dark glass (they keep their dark outline).
- **Share button:** the Web Share API where available; otherwise copy the URL and confirm with a short "Link copied" message.
- **Removed:** `components/prism/*`, `app/prism.css`, the Prism tokens in `app/globals.css`, Prism-only Tailwind theme extensions, and every component only the old home page used, once nothing imports them.
- **README.md:** update the description, the design system, and the content-editing notes (Now is now hand-written in `lib/now.ts`).

### Subpages and 404

`/software`, `/photo-album`, `/equation`, `/unpublished-book` and the 404 page get the same sky, phase engine, dock and fonts from the layout. Each keeps its layout and content; Prism pieces are swapped for Live Sky ones:

- Back link: a glass capsule, top left, with the back arrow and `text-button`.
- Page header: `text-label` eyebrow, a serif page title, body copy in `body`. The kit has no page-title size and reserves Quiapo for the name and the oracle headline, so add one token, `serif-page` (Glass Antiqua, about 32px/1.15).
- Prose (`/equation`, `/unpublished-book`): one glass card, `text-body` paragraphs in `body`, headings in `serif-title`.
- `/software`: filter chips are `ls-chip`, with the active one on `strong-bg`; app cards are glass cards; actions use the kit's button weights.
- `/photo-album`: glass frames and a glass-styled lightbox (controls as chips); masonry and keyboard navigation stay.
- Wide layouts (software, photos) keep their current wider max width on large screens; everything else is the 354px column.
- Scroll reveal and press motion apply here too.

### Open Graph image

Restyle `app/opengraph-image.tsx`: the cloud image with the midday tint, ISA23 in Quiapo (TTF, which `next/og` can read) in `ink`, and the tagline underneath. `next/og` can't read woff2, so the tagline uses its default font unless a TTF of Glass Antiqua is available. The builder decides.

## Constraints

- Next.js 16.2 (App Router), React 19, TypeScript, Tailwind v3. Per `AGENTS.md`, read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code, and heed deprecations (for example, `next/font/local` and metadata APIs).
- Home stays ISR (`revalidate = 3600`); the phase must be decided client-side (pre-paint script), never on the server.
- Accessibility: every control has an accessible name; focus is a solid 2px `ink` outline 3px out; the oracle result is announced (`aria-live`); contrast follows the kit's measured tokens; the dock never hides content (150px bottom padding).
- Performance: the audio loads only on tap; images are sized; backdrop blur follows the kit's values.
- Privacy: no location prompts and no new third-party requests except the Spotify oEmbed fetch (server-side).

## Verification

- `npm test` (sky phase maths and serialization, inline links, the existing presence and now-updated tests), `npm run lint`, `npm run build`.
- In the browser at 390 × 844: the home page in each phase (force it with the Sky control, and by faking the clock for sunrise and sunset) compared against the four mockups and the full-page midday mockup.
- Reduced-motion and no-JavaScript checks; keyboard pass through the page, sheets and dock; subpages and 404 in at least midday and night; a desktop width.
- The email signup, contact form and passcode unlock still work against their routes.

## Left to the builder

- Exact durations, springs and easing within the ranges above.
- The coordinate table's contents and the NOAA implementation details.
- The oracle card face artwork (within the kit's palette, with the card's glyph on it).
- Any other place an emoji fits (Isa's go-ahead: "use emoji where you see it fits"), as long as the kit's fixed copy stays word for word.
- Component file boundaries, and whether a given piece uses CSS or framer-motion, provided the reduced-motion rules hold.
- The OG image's tagline font (see above).

## Follow-up outside this repo

screenseiji's copy of `lib/side-quests/parse.ts` says it's shared verbatim with isa23-links. After this lands, that note is stale and should be updated in the screenseiji repo.
