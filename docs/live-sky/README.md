> Copied from the isa23 Live Sky design system for reference. The site departs from it on purpose in a few places (living-sky motion, emoji in Discord presence and the oracle face, the moving Gummy name): see docs/superpowers/specs/2026-11-26-live-sky-redesign-design.md.

isa23 Live Sky is the system for isa23's link-in-bio page (isa23-links.vercel.app): one calm column of frosted glass over a cloud sky that follows the visitor's own clock. The page has two jobs, in this order: get people to **book a tarot reading**, and get them to **follow along** (the Now card and the email signup). Everything else supports those two.

## Page order

Build the page in exactly this order, one column, `space-4` between pieces:

1. `ProfileHeader`: avatar, name, handle and server tag, tagline, bio, social row (YouTube, TikTok, Instagram, Ko-fi), share button top right.
2. `OracleCard`: draw today's card, then "Want the full reading?" and Book.
3. `NowCard`: quests from `lib/now.ts`, Watching, Seeking, Building, As of date.
4. `JourneyCard`: the email signup.
5. `AppCard` for Anicca.
6. `PodcastCard`: Seeker's Soliloquy.
7. `LinkRow` × 4: Screen Sage website, Software, Photography album, 0 = 1 = ∞.
8. `DiscordCard` with the server join.
9. `PrivateList`, with its note inside.
10. `FooterControls`: Sky (Auto, Dawn, Dusk), Ambience, sign-off.
11. `Dock`, floating: Tarot, Discord, Contact, Shop.

Removed on purpose, and not to come back: the online pill, the Writing tile and the book row, the four category chips, and the Screen Sage section (its socials became the header's icon row; its links became link rows). Discord shows in two places only: its card and the dock.

## Content and voice

- Keep isa23's own words and casing. The handle and name are lowercase "isa23"; Now lines stay as written ("tbh neglected this month", "できます.").
- Fixed copy, word for word: the tagline "where spirituality, science & story collide", the bio "I help people see themselves clearly and evolve intentionally.", and Join the journey's "Occasional dispatches from the seeker: new episodes, software, and stray thoughts on science & spirit."
- Labels are sentence case ("Join the journey", "Get Anicca on iPhone"); only the small card labels are uppercase (`text-label`).
- Keep the word "chakra" visible on the Anicca card: it is the app's store keyword.
- The ⚡ server tag and the ⟡ sign-off glyphs are content. No other emoji.

## The live sky

- Four themes, one per phase of the visitor's day: `midday` (the first, the fallback), `sunrise`, `sunset`, `night`. The page sets `data-theme` on `<html>`; see `Sky` for the timing rules.
- The cloud image never changes. Only the tint (`sky-top`, `sky-mid`, `sky-low`, `sky-bottom`), the orb (`orb-core`, `orb-edge`, `orb-glow`, `orb-halo`) and the glass change.
- Glass is light at `sunrise` and `midday` and plum-dark at `sunset` and `night`. Text tokens flip with it, so `ink` on `glass` always reads.
- Sun and moon: moon top right with stars at night; sun low left at sunrise, high left at midday, low right at sunset.
- Phase is estimated from the visitor's time zone and date. Never ask for their location.

## Color

- `brand-pink` is the one loud colour. Use it for Book, the Tarot dock button and the email arrow, with `on-pink` text (7.25:1). Never white on pink.
- `strong-bg` with `strong-fg` is the second weight (Get Anicca on iPhone, play, Join). On light skies it is `brand-plum`.
- Text on glass: `ink` for titles and labels, `body` for paragraphs, `muted` for lines and hints, `label` for small caps and text links, `asof` for the date. Each was measured on glass over the real sky in every theme: `ink` 8.01:1 or better in every sky (lowest sunset); `body` 6.64:1 or better in every sky (lowest sunset); `muted` 5.04:1 or better in every sky (lowest sunrise); `label` 5.88:1 or better in every sky (lowest sunset); `asof` 4.72:1 or better in every sky (lowest sunrise).
- Text that sits directly on the sky (the sign-off) uses `.ls-on-sky`. Everything else goes on glass.
- The palette comes from the purple and pink reference: `brand-plum` #3f2771, `brand-pink` #ed96b3, `brand-lavender` #dfe1f0, `brand-ink` #0e0642.

## Type

- **Quiapo Free** (`display`) by Aaron Amar, a Filipino brush face from jeepney signboards. Two uses only: the name (`display-name`) and the oracle headline (`display-headline`). Version 1 has capitals only. SIL Open Font License: fine to self-host and keep in the repo.
- **Glass Antiqua** (`serif`) for the tagline, card titles and prompts (`serif-tagline`, `serif-title`, `serif-prompt`).
- **Sora** (`sans`) for everything else, from `text-bio` down to `text-caption`. Japanese falls back to Hiragino Sans, then Noto Sans JP.
- Never set body copy in Quiapo or Glass Antiqua. Never go below 10.5px.

## Glass, space and shape

- Every card: `glass` fill, `glass-line` edge, `radius-card`, `shadow-card`, backdrop `blur-glass` with saturate 150%, `space-5` padding. Cards are 354px wide in a 390px screen (`space-5` gutters).
- Wells inside cards use `glass-inset` with a `hairline` edge. Rows divide with `hairline`.
- Radii run `radius-tile` 11 → `radius-control` 14 → `radius-icon` 17 → `radius-link` 20 → `radius-card` 26, with `radius-pill` for chips and pink buttons.
- Motion: the tint cross-fades over 2 seconds when the phase changes; nothing else moves. Respect `prefers-reduced-motion`.

## Iconography

- Line icons are Lucide 1.81 (ISC), 1.75 stroke, drawn in `ink`. Brand marks are Simple Icons 16.38 (CC0), single colour in `ink`, never their brand colours. Two custom marks: `tarot-card` (the dock's Tarot button) and `oracle-star` (the card back). All are in the Icons group.
- Icons are inlined so they take `currentColor`. An `<img>` of these SVGs renders black.
- An up-right arrow means the link leaves the site.

## Data

- Now reads only `lib/now.ts` in the isa23-links repo (shape in `NowCard`); its As of date is that file's last commit.
- The podcast cover comes from Spotify's public oEmbed `thumbnail_url`, refreshed daily.
- Discord keeps the current site's live presence source.
- Join the journey posts to the existing `/api/subscribe`.
- Book goes to `https://www.screenseiji.com/tarot`; Anicca goes to its App Store page.
