# Live Sky Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild isa23-links in the isa23 Live Sky design system (one glass column over a clock-driven cloud sky) with "living sky" motion, replacing Prism Glass across the home page, subpages, 404 and OG image.

**Architecture:** The kit's `tokens.css` and `bundle.css` are ported into `app/live-sky/*.css` and its components into `components/live-sky/*`. A pure, self-contained `skyClock()` in `lib/sky.ts` decides the phase both in a pre-paint inline script and in a client `SkyProvider`. Ambient sky motion is CSS (transform/opacity only); motion that answers the visitor is framer-motion or CSS transitions. Existing data and backends (`lib/discord.ts`, Lanyard presence, `/api/*`) are reused.

**Tech Stack:** Next.js 16.2 App Router, React 19, TypeScript, Tailwind v3 (utilities only), framer-motion 12, Radix Dialog, sonner, `node --test`.

**Spec:** `docs/superpowers/specs/2026-11-26-live-sky-redesign-design.md` (read it first; it wins over this plan if they ever disagree).

**Kit and mockups (this session):**
- KIT = `/private/tmp/claude-501/-Users-isa-isa23-links--claude-worktrees-website-redesign-motion-cfcc26/f5d16c64-4da1-4ffa-88d8-4b9c54ded77d/scratchpad/ds/isa23 Live Sky/`
- MOCKS = `/private/tmp/claude-501/-Users-isa-isa23-links--claude-worktrees-website-redesign-motion-cfcc26/f5d16c64-4da1-4ffa-88d8-4b9c54ded77d/scratchpad/mock/` (`Full page - midday.png`, `Night - 3 a.m.png`, `Sunrise - 7 a.m.png`, `Midday - 1 p.m.png`, `Sunset - 5 20 p.m.png`; all 390px wide at 2×)

## Global Constraints

- Per `AGENTS.md`: before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (fonts: `01-app/03-api-reference/02-components/font.md`; OG images: search `opengraph-image`). Heed deprecations.
- Fixed copy, word for word: tagline "where spirituality, science & story collide"; bio "I help people see themselves clearly and evolve intentionally."; Join the journey body "Occasional dispatches from the seeker: new episodes, software, and stray thoughts on science & spirit."; signup success "You're in. Check your inbox."; sign-off "⟡ made with cosmic energy by isa23 ⟡"; oracle "Draw your card", "tap to draw your card for today", "Want the full reading?", "Written, video or live · from $10"; Private note "Some links are locked for privacy and safety. Feel free to ask me for access!".
- URLs: Book/Tarot `https://www.screenseiji.com/tarot`; View all quests `https://www.screenseiji.com/side-quests`; Screen Sage website `https://www.screenseiji.com`; Anicca `https://apps.apple.com/us/app/anicca-chakra-tracker/id6832098125`.
- Colours only from tokens. Pink (`brand-pink` + `on-pink`) only on Book, the Tarot dock button and the email arrow. Never white on pink. Social and platform marks single-colour in `ink`.
- Emoji are allowed where they fit (Isa dropped the kit's rule). Fixed copy above stays as is.
- Clouds never move. Ambient animations touch only `transform` and `opacity` (plus the registered tokens during a phase change).
- Everything respects `prefers-reduced-motion` per the spec's reduced-motion list.
- Phase windows: sunrise = sunrise −60 min → +90 min; sunset = sunset −90 min → +60 min; midday between; night otherwise; never-sets → midday; never-rises → night. Re-check every 5 min and on `visibilitychange`.
- Storage: `localStorage["isa-sky"]` ∈ `auto|dawn|dusk`; migrate `isa-mood` once (`dawn`→`dawn`; `dusk|twilight|cosmos`→`dusk`) then remove it.
- Focus ring on every control: `outline: 2px solid var(--ink); outline-offset: 3px`.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Commit only if Isa has OK'd committing on this branch.

## Review Focus

1. **Odd or missing time zone** ("UTC", "Etc/GMT+5", "", an invalid name, or `Intl` throwing): the page still gets a valid phase and never throws. Test in Task 1.
2. **Blocked storage** (private mode, `localStorage` getter throws): Auto in memory, no exception, from both the pre-paint script and `SkyProvider`. Test in Task 1.
3. **Hydration never happens** (JS error, slow bundle): no card stays invisible. Hidden reveal states require `html.reveal-live`, which only the client sets. Checked in Task 5.
4. **Spotify oEmbed hangs or changes shape:** the page renders with the fallback cover within the timeout. Test in Task 2.
5. **Long content at 320px** (a long Now line, Japanese text, long Discord custom status or song title, 4-digit member counts): text wraps, no horizontal page scroll. Checked in Task 11.

## File Structure

```
lib/sky.ts                      skyClock, readChoice, saveChoice, phaseFor, skyInitScript (pure)
lib/sky.test.mjs
lib/inline-links.ts             parseInline (moved from lib/side-quests/parse.ts)
lib/inline-links.test.mjs
lib/podcast.ts                  getPodcastCover (Spotify oEmbed, daily)
lib/podcast.test.mjs
lib/now.ts                      hand-written quests + items, questColor
lib/now.test.mjs
lib/test/resolve-ts.mjs         test loader (moved)
lib/site.ts, lib/links.ts, lib/apps.ts   data (modified)
app/fonts/*                     kit fonts;  app/fonts.ts  localFont + Playpen
app/live-sky/tokens.css         kit tokens + @property + status + serif-page + orb vars
app/live-sky/components.css     kit bundle.css adapted (+ dock buttons, chip--strong, press)
app/live-sky/motion.css         keyframes, reveal, stars, orb, shooting star, shimmer, reduced motion
app/live-sky/pages.css          sheets, forms, toasts, Discord name/presence, subpages, gallery, lightbox
components/live-sky/            icons, sky, reveal, sheet, dock, profile-header, share-button,
                                oracle-card, now-card, journey-card, app-card, podcast-card,
                                link-row, avatar, presence, discord-name, discord-presence,
                                discord-card, private-list, footer-controls, ambience, page-header
components/sheets.tsx, contact-form.tsx, access-actions.tsx, ui/sonner.tsx, app-gallery.tsx, photo-gallery.tsx (restyled)
public/audio/ambience.<ext>     Gemini track (Task 6)
```

---

### Task 1: Sky clock

**Files:**
- Create: `lib/sky.ts`, `lib/sky.test.mjs`

**Interfaces:**
- Produces:
  - `type Phase = "night" | "sunrise" | "midday" | "sunset"`; `const PHASES: readonly Phase[]`
  - `type SkyChoice = "auto" | "dawn" | "dusk"`; `const SKY_KEY = "isa-sky"`, `const LEGACY_KEY = "isa-mood"`
  - `type SkyClock = { phase: Phase; sunrise: number | null; sunset: number | null }` (epoch ms)
  - `function skyClock(now: number, timeZone: string): SkyClock`. **Self-contained**: no reference to anything outside its own body (it gets serialized). Contains the zone → coordinates table and the NOAA sunrise/sunset maths.
  - `type StorageLike = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }`
  - `function readChoice(storage: StorageLike | null): SkyChoice`. Self-contained; does the `isa-mood` migration; any throw → `"auto"`.
  - `function saveChoice(storage: StorageLike | null, choice: SkyChoice): void` (swallows errors)
  - `function phaseFor(choice: SkyChoice, now: number, timeZone: string): Phase` (dawn → midday, dusk → night, auto → `skyClock(...).phase`)
  - `function skyInitScript(): string`: an IIFE string that reads the choice (via serialized `readChoice`), reads the zone (`Intl…timeZone`, fallback `"UTC"`), sets `data-theme` on `document.documentElement`, and adds class `js`. The whole body is wrapped in `try`; on any failure it leaves the server's `midday`.

- [ ] **Step 1: Write the failing tests** in `lib/sky.test.mjs` (use `node:test`, `node:assert/strict`, `node:vm`). Times are UTC; tolerance ±10 min.

```js
const min = 60_000, near = (a, b) => Math.abs(a - b) <= 10 * min;
test("New York, June solstice", () => {
  const c = skyClock(Date.parse("2026-06-21T16:00:00Z"), "America/New_York");
  assert.ok(near(c.sunrise, Date.parse("2026-06-21T09:25:00Z")));
  assert.ok(near(c.sunset, Date.parse("2026-06-22T00:31:00Z")));
});
test("New York, December solstice", () => {
  const c = skyClock(Date.parse("2026-12-21T17:00:00Z"), "America/New_York");
  assert.ok(near(c.sunrise, Date.parse("2026-12-21T12:17:00Z")));
  assert.ok(near(c.sunset, Date.parse("2026-12-21T21:32:00Z")));
});
test("Sydney, December (southern summer)", () => {
  const c = skyClock(Date.parse("2026-12-21T02:00:00Z"), "Australia/Sydney");
  assert.ok(near(c.sunrise, Date.parse("2026-12-20T18:41:00Z")));
  assert.ok(near(c.sunset, Date.parse("2026-12-21T09:05:00Z")));
});
test("phases through a New York winter day", () => {
  const at = (iso) => skyClock(Date.parse(iso), "America/New_York").phase;
  assert.equal(at("2026-12-21T08:00:00Z"), "night");    // 03:00 EST
  assert.equal(at("2026-12-21T11:30:00Z"), "sunrise");  // 06:30
  assert.equal(at("2026-12-21T17:00:00Z"), "midday");   // 12:00
  assert.equal(at("2026-12-21T21:00:00Z"), "sunset");   // 16:00
  assert.equal(at("2026-12-21T23:00:00Z"), "night");    // 18:00
});
test("polar day and polar night", () => {
  assert.deepEqual(skyClock(Date.parse("2026-06-21T12:00:00Z"), "Arctic/Longyearbyen"), { phase: "midday", sunrise: null, sunset: null });
  assert.equal(skyClock(Date.parse("2026-12-21T12:00:00Z"), "Arctic/Longyearbyen").phase, "night");
});
test("odd or invalid zones still return a phase", () => {
  for (const tz of ["UTC", "Etc/GMT+5", "", "Not/AZone", "America/Argentina/Salta"])
    assert.ok(PHASES.includes(skyClock(Date.parse("2026-12-21T17:00:00Z"), tz).phase));
});
test("survives serialization", () => {
  const revived = new Function(`return (${skyClock.toString()})`)();
  const now = Date.parse("2026-12-21T11:30:00Z");
  assert.deepEqual(revived(now, "America/New_York"), skyClock(now, "America/New_York"));
});
test("readChoice: saved, migrated, blocked", () => { /* fake storage Map */
  // {"isa-sky":"dusk"} → "dusk"
  // {"isa-mood":"cosmos"} → "dusk", and afterwards isa-sky === "dusk", isa-mood removed
  // {"isa-mood":"dawn"} → "dawn";  {"isa-sky":"bogus"} → "auto";  null → "auto"
  // storage whose getItem throws → "auto"
});
test("phaseFor overrides", () => {
  assert.equal(phaseFor("dawn", Date.parse("2026-12-21T08:00:00Z"), "America/New_York"), "midday");
  assert.equal(phaseFor("dusk", Date.parse("2026-12-21T17:00:00Z"), "America/New_York"), "night");
});
test("init script sets theme and js class", () => {
  // vm context: { window, document: { documentElement: { setAttribute, classList: { add } } },
  //   localStorage, Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }) }, Date: fixed now }
  // isa-sky=dusk → data-theme "night", classList has "js"
  // empty storage, NY at 2026-12-21T17:00Z → "midday"
  // localStorage getter throws → data-theme set to a valid phase, "js" added
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `node --import ./lib/side-quests/resolve-ts.mjs --test lib/sky.test.mjs`
Expected: FAIL (cannot find module `./sky.ts` exports).

- [ ] **Step 3: Implement `lib/sky.ts`.** Zone table: a representative city per zone for at least America/{New_York, Chicago, Denver, Phoenix, Los_Angeles, Anchorage, Toronto, Vancouver, Mexico_City, Bogota, Lima, Santiago, Sao_Paulo, Argentina/Buenos_Aires}, Pacific/{Honolulu, Auckland}, Europe/{London, Dublin, Lisbon, Madrid, Paris, Berlin, Rome, Amsterdam, Stockholm, Oslo, Helsinki, Athens, Istanbul, Moscow}, Africa/{Cairo, Lagos, Nairobi, Johannesburg}, Asia/{Dubai, Kolkata, Bangkok, Singapore, Manila, Shanghai, Hong_Kong, Seoul, Tokyo}, Australia/{Sydney, Melbourne, Perth}, Arctic/Longyearbyen. Unknown zone: longitude = the zone's UTC offset at `now` (from `Intl.DateTimeFormat(..., { timeZoneName: "longOffset" })`) × 15, latitude 40, or −35 if the name starts with `Australia/`, `Antarctica/`, `America/Argentina/`, or is one of `America/Santiago`, `America/Sao_Paulo`, `America/Montevideo`, `America/Asuncion`, `Africa/Johannesburg`, `Africa/Maputo`, `Pacific/Auckland`, `Pacific/Fiji`. Invalid zone → treat as UTC. The calendar day is the zone's local date at `now`. Standard NOAA formulas (zenith 90.833°).

- [ ] **Step 4: Run the tests and see them pass**

Run: `node --import ./lib/side-quests/resolve-ts.mjs --test lib/sky.test.mjs`
Expected: all PASS.

- [ ] **Step 5: Commit** `feat(sky): clock-driven sky phase with pre-paint script`

---

### Task 2: Content data and helpers

**Files:**
- Create: `lib/inline-links.ts`, `lib/inline-links.test.mjs`, `lib/podcast.ts`, `lib/podcast.test.mjs`, `lib/now.test.mjs`, `lib/test/resolve-ts.mjs` (moved)
- Modify: `lib/now.ts` (rewrite), `lib/site.ts`, `lib/links.ts`, `package.json` (test script path), `app/page.tsx` (remove Now/Writing widgets and side-quests use), `README.md` (Now editing note)
- Delete: `lib/side-quests/` (fetch.ts, parse.ts, fetch.test.mjs, resolve-ts.mjs after the move), `components/now-strip.tsx`

**Interfaces:**
- Produces:
  - `parseInline(text: string): { text: string; href?: string }[]`: the existing implementation, moved verbatim with its `INLINE`, `HTTP_URL` and `trimUrl` helpers.
  - `lib/now.ts`: `type NowQuest = { title: string; line: string; link?: string; color?: string }`, `type NowItem`, `now: { quests: NowQuest[]; items: NowItem[] }` (the content in the spec, word for word), `NOW_PALETTE = ['#24bfb2','#e8b860','#60a5fa','#f472b6','#a3e635','#fb923c','#c084fc','#f87171']`, `questColor(q: NowQuest, index: number): string`.
  - `getPodcastCover({ timeoutMs = 5000 } = {}): Promise<string>`. Never throws; `FALLBACK_COVER = "/img/podcast-cover.jpg"`.
  - `lib/site.ts` additions: `tarot`, `sideQuests`, `screenSage.website = "https://www.screenseiji.com"`, `screenSage.kofi = "https://ko-fi.com/screenseiji"`, `reading: { ask, price }`, `anicca: { name, label: "Chakra tracker · iPhone", tagline: "Read your energy. Notice your patterns.", chips: ["Free to start", "Mood & energy journal"], cta: "Get Anicca on iPhone", href }`, `ambienceSrc: "/audio/ambience.m4a"` (Task 6 corrects the extension if Gemini's file differs).
  - `lib/links.ts` additions (keep the old exports until Task 10): `type IconLink = { label: string; href: string; icon: IconName; external?: boolean }`, `socials: IconLink[]` (YouTube, TikTok, Instagram, Ko-fi, with `brand-*` icons), `linkRows: IconLink[]` (Screen Sage website/globe/external, Software//software/sparkles, Photography album//photo-album/image, 0 = 1 = ∞//equation/infinity), `lockedLinks` with `icon: IconName` (instagram → `brand-instagram`, projects → `sparkles`, personal-website → `globe`; keys unchanged). `IconName` is declared in Task 3; until then type the field as `string` and tighten it in Task 3.

- [ ] **Step 1: Write the failing tests**
  - `inline-links.test.mjs`: `parseInline("see [VisionQuest](https://reviews.screenseiji.com/series/visionquest).")` → `[{text:"see "},{text:"VisionQuest",href:"https://reviews.screenseiji.com/series/visionquest"},{text:"."}]`; a bare URL with a trailing period drops the period; `[x](ftp://a)` stays plain text `"x"`; `"できます."` → `[{text:"できます."}]`.
  - `now.test.mjs`: `now.quests.map(q => q.title)` deep-equals `["Critiquing","Fitness","Japanese"]`; `now.items.map(i => i.label)` equals `["Watching","Seeking","Building"]`; `questColor({title:"x",line:"y"}, 1) === "#e8b860"`; `questColor(now.quests[0], 0) === "#a3e635"`.
  - `podcast.test.mjs` (stub `globalThis.fetch` as in `now-updated.test.mjs`): the request URL is `https://open.spotify.com/oembed?url=` + `encodeURIComponent(site.podcast.spotify)` with `next.revalidate === 86400`; a 200 with `{thumbnail_url:"https://i.scdn.co/image/abc"}` returns that URL; a 500, invalid JSON, or a missing `thumbnail_url` returns `"/img/podcast-cover.jpg"`; a fetch that never resolves returns the fallback within `timeoutMs: 50`.

- [ ] **Step 2: Move the loader** to `lib/test/resolve-ts.mjs`, set `"test"` in `package.json` to `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --import ./lib/test/resolve-ts.mjs --test "lib/**/*.test.mjs"`, and run `npm test`. Expected: the new tests FAIL; presence, now-updated and sky PASS.

- [ ] **Step 3: Implement** the four lib files. In `app/page.tsx`, drop `getActiveQuests`, `NowWidget`, `WritingWidget`, `NowList`, `NowNotes`. Delete `lib/side-quests/` and `components/now-strip.tsx`. Rewrite the `lib/now.ts` header comment (quests are hand-written here; the As of date is still this file's last commit). Update the README's `lib/now.ts` bullet.

- [ ] **Step 4: Verify**

Run: `npm test && npx tsc --noEmit`
Expected: all tests PASS; no type errors. `grep -rn "side-quests" app components lib` → only the `sideQuests` URL.

- [ ] **Step 5: Commit** `feat(now): hand-written quests in lib/now.ts; Spotify cover; Live Sky links`

---

### Task 3: Live Sky foundation and the living sky

**Files:**
- Create: `app/fonts/` (copy KIT/fonts/*), `app/fonts.ts`, `app/live-sky/{tokens,components,motion,pages}.css`, `components/live-sky/icons.tsx`, `components/live-sky/sky.tsx`, `docs/live-sky/` (copy KIT/README.md and KIT/components/*/README.md, for future edits)
- Modify: `app/layout.tsx`, `app/globals.css` (keep only the Tailwind directives and a minimal base), `public/img/podcast-cover.jpg` (replace with the kit's), add `public/img/anicca-icon.png` (`sips -Z 204` from the kit's 1024px PNG)
- Stop importing: `app/prism.css` (deleted in Task 10). Subpages look unstyled until Tasks 8–9. That's expected mid-branch.

**Interfaces:**
- Produces:
  - `app/fonts.ts`: `quiapo`, `glassAntiqua`, `sora` (`next/font/local`, weights 300–700) and `playpen` (Google), with variables `--font-quiapo`, `--font-glass-antiqua`, `--font-sora`, `--font-playpen`. `tokens.css` sets `--font-display: var(--font-quiapo), Impact, sans-serif`, `--font-serif: var(--font-glass-antiqua), Georgia, serif`, `--font-sans: var(--font-sora), "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif`, `--font-gummy: var(--font-playpen), var(--font-sans)`. Drop the kit's `@font-face` rules.
  - `tokens.css` additions: `--status-idle: #f0b232; --status-dnd: #f23f43; --status-offline: #80848e`; `--text-serif-page: 400 32px/1.15 var(--font-serif)`; `@property` registrations (`syntax: "<color>"`, `inherits: true`) for every colour token that differs between themes; `--orb-left`, `--orb-top` (`<length-percentage>`) and `--orb-size` (`<length>`) per theme, converted from the kit's orb offsets to left/top within the fixed layer (midday 54px/92px/60px; sunrise −30px / calc(100% − 396px) / 96px; sunset calc(100% − 70px) / calc(100% − 168px) / 64px; night calc(100% − 92px) / 96px / 46px).
  - `components.css`: bundle.css with `/_blob/<id>` → real paths (`/img/cosmic-background.jpg`), the `ls-stage` rules adapted to fixed full-viewport layers, `.ls-dock :is(a, button)`, `.ls-chip--strong` (strong-bg/strong-fg), `.ls-press` (active scale .96; hover lift 1px on `(hover: hover)`), `.ls-page` (column max-width 354px, centred, padding `var(--page-top) var(--space-5) var(--page-bottom)`, gap `space-4`), `.ls-page--wide` (max-width 960px).
  - `icons.tsx`: `type IconName` = the 23 kit icons (file names without `.svg`) plus `tree`, `moon`, `trend`, `checklist`, `book`, `close` (path data taken from `components/prism/glyph.tsx`, drawn with stroke 1.75). `function Icon({ name, size = 18, flip = false, className }: { name: IconName; size?: number; flip?: boolean; className?: string })` renders an inline `<svg aria-hidden="true">` in `currentColor`; `flip` mirrors horizontally.
  - `sky.tsx` (client): `SkyProvider({ children })`, `useSky(): { phase: Phase; choice: SkyChoice; setChoice(c: SkyChoice): void }`, `SkyBackdrop()`.
    - SkyProvider: initial phase from `document.documentElement.dataset.theme` on mount (the init script set it). Recomputes every 5 min and on visibility. Sets `data-theme`. Adds `html.sky-fade` one frame after mount, unless reduced motion.
    - SkyBackdrop renders `.ls-sky`, `.ls-tint`, three `.ls-stars` layers, `.ls-orbs > .ls-orb-glow + .ls-orb`, `.ls-shooting`, `.ls-fade`, all `aria-hidden`.
  - `layout.tsx`: `<html lang="en" data-theme="midday" className={fonts} suppressHydrationWarning>`. First thing in `<body>`: `<script dangerouslySetInnerHTML={{ __html: skyInitScript() }} />`. Then `SkyProvider > PresenceProvider > SheetsProvider` with `SkyBackdrop`, `{children}`, the old `SiteDock` (replaced in Task 4), `Toaster`, `Analytics`. Remove `ThemeProvider`, `CosmicBackground`, `DynamicIsland`, `GlassLight`, the layout's `getDiscordProfile` call, and the Figtree/Nunito/Fraunces fonts. Keep the metadata. Until Task 4, `components/ui/sonner.tsx` drops `useMood` and uses `theme="system"`.
- Motion in `motion.css` (contract):
  - `html.sky-fade` transitions every registered colour token, `--orb-left`/`--orb-top`/`--orb-size` and `.ls-sky`'s `filter` over 2s ease-in-out.
  - `.ls-orb-glow` breathes on a ~8s loop (scale 1 → 1.06, opacity .85 → 1).
  - `.ls-stars` layers are visible only at night (opacity transitioned) and each runs its own 4–7s twinkle with different delays and background offsets.
  - `.ls-orbs` is moved by SkyBackdrop on scroll: `translate3d(0, -min(scrollY × 0.08, 120px), 0)`, via rAF.
  - Shooting star at night only, via WAAPI: a streak about 120px long crosses about 300px at a random spot in the top 40% and a random angle between 15° and 35°, in 1s, every 12–25s. It stops while hidden or under reduced motion.
  - Under `prefers-reduced-motion: reduce`, none of this runs and `sky-fade` is never added.

- [ ] **Step 1: Write the code** above (fonts, CSS, icons, sky, layout). For each kit component's markup and class names, use `KIT/components/<Name>/preview.html`.

- [ ] **Step 2: Typecheck and test**

Run: `npx tsc --noEmit && npm test`
Expected: PASS.

- [ ] **Step 3: Verify in the browser** (`preview_start` `isa23-links`, `resize_window` 390×844). For each of `dawn` and `dusk` in `localStorage["isa-sky"]` plus a reload, and for `sunrise`/`sunset` set directly with `document.documentElement.dataset.theme = …`, check:
  - `getComputedStyle(document.documentElement).getPropertyValue('--glass')` matches the token table for that phase.
  - `.ls-orb` sits where the matching mockup shows the sun or moon.
  - The stars are visible only at night.
  - A shooting star appears within 30s at night.
  - With `isa-sky` set to `auto`, `data-theme` matches `phaseFor("auto", Date.now(), tz)`.
  - No console errors.
  - Changing the theme with `sky-fade` present cross-fades (a screenshot mid-transition differs from both end states).

- [ ] **Step 4: Commit** `feat(sky): Live Sky tokens, fonts, icons and the living sky backdrop`

---

### Task 4: Sheets, dock, forms and toasts

**Files:**
- Create: `components/live-sky/sheet.tsx` (from `components/prism/sheet.tsx`, restyled), `components/live-sky/dock.tsx`
- Modify: `components/sheets.tsx`, `components/contact-form.tsx`, `components/access-actions.tsx`, `components/ui/sonner.tsx`, `app/layout.tsx` (Dock replaces SiteDock), `app/live-sky/pages.css`

**Interfaces:**
- Consumes: `Icon`, `useSky` (Task 3), `site` (Task 2).
- Produces:
  - `Sheet` (same props as today: `open, onOpenChange, title, text?, children?`). Panel `.ls-sheet__panel`: glass with `blur-dock`, top radius `radius-card`, title `.ls-title`, text `.ls-copy`. Keeps the drag-to-close and reduced-motion fade.
  - `SheetRequest` loses `journey`: `{ name: "podcast" } | { name: "contact"; purpose?: string } | { name: "shop" } | { name: "access"; link: { key: string; label: string } }`. `useSheets()` and `SheetTrigger` stay.
  - The Shop sheet's "Get notified" (`ls-btn-strong`) closes the sheet, then after the exit animation (~400ms) runs `document.getElementById("join")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" })` and focuses `#join-email` (`preventScroll: true`). "Not now" is an `ls-chip`.
  - Access sheet: "Ask by email" (`ls-btn-strong`, mail icon) opens contact with `purpose: "access"`; "Not now" `ls-chip`; "Have a passcode?" text button → password `.ls-field` + "Unlock" (`ls-btn-strong`, lock icon). Remove "Message on Discord".
  - Contact form: `.ls-field` inputs, select and textarea; labels `.ls-field-label` (600 12px sans, `ink`); submit `ls-btn-strong` "Send message". Validation and toasts unchanged.
  - `Dock()` (client): `<nav aria-label="Quick links" className="ls-dock ls-dock--fixed">`, in this order:
    1. `<a className="ls-primary ls-press" href={site.tarot} target="_blank" rel="noopener noreferrer" aria-label="Book a tarot reading">` with `tarot-card`
    2. Discord invite `<a aria-label="Join the Discord server">` with `brand-discord`
    3. `<button aria-label="Contact">` with `mail`, opening contact
    4. `<button aria-label="Shop">` with `shopping-bag`, opening shop
  - Toaster: `theme` from `useSky().phase` (`sunset`/`night` → dark); style vars `--normal-bg: var(--glass)`, `--normal-border: var(--glass-line)`, `--normal-text: var(--ink)`, radius `var(--radius-control)`, with blur.

- [ ] **Step 1: Implement** the above. The Podcast sheet keeps the Spotify iframe.
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint`. Expected: clean.
- [ ] **Step 3: Verify in the browser** at 390px, midday and night:
  - The dock matches the bottom of `Full page - midday.png` (Tarot pink, the other three chips).
  - Each dock button has its accessible name (`read_page`).
  - Contact opens the restyled form, and an empty submit shows the "Name is required" toast.
  - Shop opens "Coming soon on Shopify".
  - Escape and the scrim close sheets.
  - Tab focus shows the 2px ink ring on the dock buttons.
- [ ] **Step 4: Commit** `feat(live-sky): dock, sheets, forms and toasts`

---

### Task 5: Home page, top half (header, oracle, now, journey) and reveal motion

**Files:**
- Create: `components/live-sky/{reveal,profile-header,share-button,oracle-card,now-card,journey-card}.tsx`, `components/live-sky/avatar.tsx` (moved `AnimatedImg` and `Avatar` from `components/prism/avatar.tsx`), `components/live-sky/presence.tsx` (moved `PresenceProvider`, `usePresence`, `StatusDot` from `components/prism/presence.tsx`, restyled)
- Modify: `app/page.tsx`, `app/layout.tsx` (mount `RevealObserver`, import the moved `PresenceProvider`), `app/live-sky/motion.css`

**Interfaces:**
- Consumes: `now`, `questColor`, `parseInline`, `formatAsOf`, `getDailyCard` (`lib/oracle.ts`), `DiscordProfile`, `socials`, `site`, `Icon`.
- Produces:
  - **Reveal contract.**
    - Any element with class `ls-reveal` and inline `--i` (stagger index) rises in.
    - CSS: `html.js .ls-reveal { animation: ls-rise .7s <ease-out> backwards; animation-delay: calc(var(--i,0) * 70ms + 80ms) }` (16px up, opacity 0 → 1).
    - `html.reveal-live .ls-reveal:not(.is-in) { opacity: 0; transform: translateY(16px); animation: none }`.
    - `.ls-reveal.is-late { animation-delay: 0s }`.
    - `RevealObserver()` (client, renders null) runs in `useLayoutEffect`, in this order:
      1. Add `is-in` to every `.ls-reveal` already intersecting the viewport.
      2. Add `reveal-live` to `<html>`.
      3. `IntersectionObserver` (rootMargin `0px 0px -8% 0px`) adds `is-in is-late` once per element and unobserves it.
      4. Re-scan on route change (`usePathname`).
    - Under reduced motion it adds `is-in` to everything and skips `reveal-live`.
  - `ProfileHeader({ profile }: { profile: DiscordProfile })`:
    - `.ls-header` with the avatar (live, `AnimatedImg`, 112px), `<h1 class="ls-name">isa23</h1>`, and `.ls-handle` "@{profile.username}" + `.ls-tag` (badge img + text) when `profile.tag`.
    - `.ls-tagline`, `.ls-bio`, `.ls-socials` (46px `.ls-social.ls-press` links with `aria-label`), and `ShareButton` absolutely top right.
    - Each piece gets `ls-reveal` with `--i` 0–4.
  - `ShareButton()`: `navigator.share({ title: "isa23", url: location.origin })` when available. Otherwise `navigator.clipboard.writeText(location.origin)` + `toast("Link copied")`. A user-cancelled share is ignored.
  - `OracleCard()`:
    - Label "Daily Oracle". The art + text row is one `<button aria-pressed>`.
    - Back: `.ls-oracle-art` with the `oracle-star` icon.
    - Face: `brand-pink-soft` card with a plum inner border and the card's `glyph` (32px) centred.
    - The flip is framer-motion `rotateY` 0 → 180 on a spring (bounce ~.3, ~0.7s) with `backface-visibility: hidden` faces.
    - On the first draw, 8 sparkle particles burst out of the star (CSS keyframes, staggered).
    - The text column cross-fades: back shows `.ls-oracle-head` + `.ls-oracle-hint`; face shows `.ls-title` name + `.ls-oracle-drawn` message.
    - `aria-live="polite"` announces "{name}. {message}".
    - After the first draw, Book gets class `is-shimmer` once (one gradient sweep, 1.2s; `animationend` removes it; a ref guards against repeats).
    - Tapping again turns the card back over.
    - Book is `<a className="ls-btn-pink ls-press" href={site.tarot} target="_blank">Book <Icon name="arrow-up-right"/></a>`.
    - Under reduced motion: an opacity cross-fade, no particles, no shimmer.
  - `NowCard({ updated }: { updated: Date | null })` (server):
    - Head "Now" + `.ls-view-all` "View all quests" ↗ to `site.sideQuests`.
    - A `.ls-quest` per quest: dot `questColor`; the title is a link when `link` is set, with a trailing `.ls-arrow` repeating the link (`aria-hidden`, `tabIndex={-1}`); the line goes through `parseInline` (anchors underlined, `label` colour).
    - Then `.ls-hair`, the `.ls-item` rows, and `.ls-caption` "As of {formatAsOf(updated)}" when `updated` is set.
  - `JourneyCard()` (client):
    - `<section id="join">` with the title, the fixed copy, and a form: honeypot `company`, `<input id="join-email" type="email" class="ls-field" placeholder="your@email.com" aria-label="Email address">`, and `<button class="ls-go" aria-label="Join">` with `arrow-right`.
    - On success, `AnimatePresence` + `motion.div layout` swap the form for `<p class="ls-copy">You're in. Check your inbox.</p>`.
    - Invalid email: `<p role="alert" class="ls-row-line">Please enter a valid email.</p>`. Network or 500: "Something went wrong. Please try again."
    - No toasts.
  - `app/page.tsx` renders `<main className="ls-page">`: JSON-LD, `ProfileHeader`, `OracleCard`, `NowCard`, `JourneyCard`, then (until Task 7) the remaining old sections. Fetch `getDiscordProfile()`, `getNowUpdated()`, `getPodcastCover()` in `Promise.all`.

- [ ] **Step 1: Implement** the above.
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint && npm test`. Expected: clean.
- [ ] **Step 3: Verify in the browser** at 390×844 against `Midday - 1 p.m.png` and `Night - 3 a.m.png`:
  - The header and oracle card match in layout, type and colour.
  - Drawing flips the card, shows the name and message, and shimmers Book once (draw → undraw → draw: no second shimmer).
  - The Now card matches `Full page - midday.png` (dots, ↗ on Critiquing, As of).
  - Submitting `not-an-email` shows the inline alert. A valid address returns 200 and morphs in place, or shows the inline error if `RESEND_*` is unset.
  - Reveal: scroll down and the cards rise once.
  - Run `document.documentElement.classList.remove('reveal-live')` and check that every `.ls-reveal` has computed opacity 1 (Review Focus 3).
  - Emulate reduced motion (`matchMedia` override, or set `is-in` on everything) and check nothing animates.
- [ ] **Step 4: Commit** `feat(home): Live Sky header, oracle, Now and Join the journey with motion`

---

### Task 6: Ambience track from Gemini (needs Isa)

**Files:**
- Create: `public/audio/ambience.<ext>`
- Modify: `lib/site.ts` (`ambienceSrc`)

- [ ] **Step 1:** Load the Claude in Chrome tools (one `ToolSearch` `select:` call). Open `https://gemini.google.com` in Isa's Chrome; she is signed in there. Ask Gemini's music generation for: "a slow, calm, meditative instrumental melody led by soprano saxophone, soft and spacious, gentle reverb, about 60 BPM, no drums, suitable to loop quietly under a link-in-bio page at night". If the sax isn't convincing, retry with viola, then string quartet.
- [ ] **Step 2:** Before downloading, tell Isa the file name, source (gemini.google.com) and size, and wait for her yes. Download it into the scratchpad, not the repo.
- [ ] **Step 3:** Isa listens and approves. If the file is a video, extract the audio: `ffmpeg -i in.mp4 -vn -c:a aac -b:a 128k ambience.m4a`. Check it with `ffprobe` (duration > 20s, an audio stream). Aim for under 1.5 MB. Copy it to `public/audio/` and set `site.ambienceSrc`.
- [ ] **Step 4: Commit** `feat(ambience): Gemini-generated ambience track`

If Isa isn't available, carry on with Tasks 7–10 and come back. Task 11 can't pass without this (ship gate).

---

### Task 7: Home page, bottom half (app, podcast, links, Discord, private, footer)

**Files:**
- Create: `components/live-sky/{app-card,podcast-card,link-row,discord-name,discord-presence,discord-card,private-list,footer-controls,ambience}.tsx`
- Modify: `app/page.tsx` (final order), `app/live-sky/pages.css` (Gummy name as `.ls-gummy` + `.ls-font-gummy`, nameplate, presence lines)
- Delete: `components/page-settings.tsx` (the drone), `components/discord-profile-card.tsx`, `components/discord-presence.tsx`, `components/podcast-embed.tsx`, `components/oracle-card.tsx` (old), `components/journey-form.tsx`

**Interfaces:**
- Consumes: `site.anicca`, `site.ambienceSrc`, `linkRows`, `lockedLinks`, `useSheets`, `useSky`, `usePresence`, `Avatar`, `AnimatedImg`, `Icon`.
- Produces:
  - `AppCard()`: the kit's AppCard. 68px `next/image` icon `/img/anicca-icon.png`, `.ls-label` label, `.ls-title` "Anicca", tagline `.ls-copy`, chips as `<span class="ls-chip">`, `ls-btn-strong ls-press` with the `download` icon (opens in a new tab).
  - `PodcastCard({ cover }: { cover: string })`: 84px cover `<img>`, label "Podcast", `.ls-title` "Seeker's Soliloquy", `.ls-muted` "latest episodes". `.ls-pod-row`: `<SheetTrigger sheet={{ name: "podcast" }} className="ls-play ls-press" ariaLabel="Play Seeker's Soliloquy">` with `play`, then three `.ls-chip` links (`brand-spotify`, `brand-applepodcasts`, `brand-youtube`).
  - `LinkRow({ link }: { link: IconLink })`: `.ls-link.ls-press.ls-reveal`, icon left, label centred. External links get `target="_blank"` plus `<span class="sr-only"> (opens in a new tab)</span>`.
  - `DiscordDisplayName` (moved as is, classes renamed `pg-gummy` → `ls-gummy`, `font-gummy` → `ls-font-gummy`; keeps the infinite Gummy loop, stopped under reduced motion) and `PresenceMeta` + `NamePlate` (moved, restyled: status dot colour from `STATUS`, custom status with emoji, activity, Spotify line with 16px art).
  - `DiscordCard({ profile })`:
    - `.ls-card.ls-discord`. Banner (`AnimatedImg` of `profile.banner`, else `bannerColor`, else the kit gradient) + `.ls-badge` (Discord icon + "Discord").
    - `.ls-d-body`: `Avatar` 76px with decoration and `StatusDot`, then `NamePlate` (name + `.ls-tag`), `PresenceMeta`.
    - `.ls-server`: icon, name `.ls-row-title`, "{online} online · {members} members" `.ls-row-line`, `.ls-join` "Join" link.
  - `PrivateList()`: `.ls-card`, `.ls-label` "Private", then a `.ls-pv` per locked link: `.ls-tile` icon, title, hint, and `<SheetTrigger sheet={{ name: "access", link: { key, label } }} className="ls-ask" ariaLabel={`Ask for access to ${label}`}>Ask <Icon name="lock" size={13}/></SheetTrigger>`. Then the note in `.ls-row-line`.
  - `useAmbience(src: string): { on: boolean; loading: boolean; toggle(): void }`:
    - Create the `AudioContext` on the first toggle (the user gesture); fetch and decode once (cached in a ref).
    - Loop by scheduling overlapping `AudioBufferSourceNode`s with a 3s gain crossfade at each seam, using a look-ahead timer.
    - Master fades 0 → 0.5 over 2s on start, and to 0 over 1.2s on stop, then stop the sources and `suspend()`.
    - On a fetch or decode error: `on=false`, `loading=false`, no toast. Clean up on unmount.
  - `FooterControls()`:
    - `.ls-footer`. A `role="group" aria-label="Sky"` `.ls-seg` with Auto/Dawn/Dusk `<button aria-pressed>`, and a `motion.span layoutId="sky-pill"` behind the active one (`strong-bg`).
    - An Ambience `.ls-chip.ls-press` `aria-pressed` showing `music`, or 4 animated level bars while on.
    - `<p class="ls-made ls-on-sky">⟡ made with cosmic energy by isa23 ⟡</p>`.
  - `app/page.tsx` final order (spec §Page order):
    1. Header, Oracle, Now, Journey
    2. AppCard, PodcastCard
    3. 4 × LinkRow
    4. DiscordCard, PrivateList, FooterControls
    - Every card has `ls-reveal` and `--i` = its position.
    - Remove the remaining old sections and imports (`ProfileHero`, `AppShelf`, `ListGroup`, `PodcastEmbed`, `PageSettings`, old `OracleCard`).

- [ ] **Step 1: Implement** the above.
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint && npm test`. Expected: clean.
- [ ] **Step 3: Verify in the browser** at 390px:
  - The full page matches `Full page - midday.png` from header to dock, piece by piece.
  - Play opens the Spotify sheet.
  - Ask opens the access sheet, and the passcode form posts to `/api/unlock` (a wrong code shows the error toast).
  - Sky Dusk forces night with the pill sliding; Auto returns to the clock; the choice survives a reload.
  - Ambience starts after a tap (network shows the audio fetched only then), fades out on a second tap, and loops with no click at the seam (listen across one loop point, or check that the scheduled gains overlap).
  - The Discord name keeps the Gummy loop.
- [ ] **Step 4: Commit** `feat(home): app, podcast, links, Discord, private and footer in Live Sky`

---

### Task 8: Subpage shell, prose pages and 404

**Files:**
- Create: `components/live-sky/page-header.tsx`
- Modify: `app/equation/page.tsx`, `app/unpublished-book/page.tsx`, `app/not-found.tsx`, `app/live-sky/pages.css`
- Delete: `components/back-link.tsx`

**Interfaces:**
- Produces:
  - `BackLink({ label = "Back" }: { label?: string })`: `<Link href="/" className="ls-back ls-press ls-reveal">`. Glass capsule, `arrow-right` flipped, `text-button`, `aria-label` "Back to home" when the label is "Back".
  - `PageHeader({ label, title, children }: { label: string; title: string; children?: ReactNode })`: `<header className="ls-card ls-page-head ls-reveal">` with `.ls-label`, `<h1 class="ls-page-title">` (`--text-serif-page`), and children in `.ls-copy`.
  - `.ls-prose` (inside `.ls-card`): `p` in `body` at `text-body`, `h2` as `.ls-title`, lists indented with `muted` markers, links in `label` colour, underlined.
  - `/equation`: BackLink "Home", PageHeader `label="An essay" title="0 = 1 = ∞"`, prose card.
  - `/unpublished-book`: BackLink, PageHeader (book title, its lead paragraph), prose card; its `ListGroup`/`ListRow` chapters become `.ls-pv`-style rows (`book` icon tile + title + line) inside a card.
  - 404: a centred `.ls-card`: `.ls-page-title` "∞ ≠ 404", `.ls-title` "You've wandered off the map", the existing body line, and `ls-btn-strong` "Back to home" (arrow flipped).
- [ ] **Step 1: Implement.**
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint`. Expected: clean.
- [ ] **Step 3: Verify in the browser** at 390px and 1280px, midday and night: /equation, /unpublished-book and /nope (404) read on glass with the kit's type, the back link returns home, the dock is present, and there's no Prism styling left.
- [ ] **Step 4: Commit** `feat(pages): Live Sky prose pages and 404`

---

### Task 9: Software and photo album

**Files:**
- Modify: `lib/apps.ts` (`glyph` + `color` → `icon: IconName`: yggdrasil `tree`, the `sparkles` app `sparkles`, `moon`, `trend`, `checklist`, `book`, matching today's glyphs), `components/app-gallery.tsx`, `components/photo-gallery.tsx`, `app/software/page.tsx`, `app/photo-album/page.tsx`, `app/live-sky/pages.css`

**Interfaces:**
- Consumes: `BackLink`, `PageHeader`, `Icon`.
- Produces:
  - `/software`:
    - `<main className="ls-page ls-page--wide">`, BackLink, PageHeader (label "Apps for mind, mood & meaning", title "Software", the existing body).
    - Filter chips are `<button class="ls-chip ls-press" aria-pressed>`, with the active one getting `.ls-chip--strong`.
    - App cards are `.ls-card`: a 52px `.ls-app-tile` (`glass-inset`, `hairline`, `radius-icon`, 24px icon in `ink`), name `.ls-title`, descriptor `.ls-label`, blurb `.ls-copy`. Links are `.ls-chip` with `arrow-up-right`; the first one is `.ls-chip--strong`.
    - Grid: 1 column, 2 at ≥640px. The framer layout animations stay (off under reduced motion).
  - `/photo-album`:
    - PageHeader (label "Photography", title "Photo album").
    - Collection headings: `.ls-title.ls-on-sky` + `.ls-row-line.ls-on-sky`.
    - Photo frames: `radius-link`, 1px `glass-line`, `shadow-card`; the hover/focus caption is an `.ls-chip`.
    - Lightbox: backdrop `rgba(14,6,66,.82)` with blur 18px; close/prev/next are 44px round buttons (`rgba(255,255,255,.16)`, white icons, `close` and `arrow-right` with prev flipped); caption in white `text-body`. Keyboard navigation unchanged.
- [ ] **Step 1: Implement.**
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint`. Expected: clean.
- [ ] **Step 3: Verify in the browser** at 390px and 1280px: filters narrow the list with the active chip in `strong-bg`, external links open in a new tab, the lightbox opens, arrows and Escape work, and focus returns to the photo.
- [ ] **Step 4: Commit** `feat(pages): Live Sky software gallery and photo album`

---

### Task 10: OG image, cleanup and README

**Files:**
- Modify: `app/opengraph-image.tsx`, `tailwind.config.ts` (drop the Prism theme extensions; keep `content`), `lib/links.ts` (remove `primaryLinks`, `screenSageApps`, `podcastPills`, `GlyphLink`), `README.md` (Live Sky, the sky engine, Ambience, editing notes), `PLAN.md` untouched
- Delete: `components/prism/`, `app/prism.css`, `components/theme-provider.tsx`, `components/cosmic-background.tsx`, `components/site-dock.tsx`, plus anything `grep` shows as unused

**Interfaces:**
- OG image (1200×630): `readFile` the kit's sky JPEG (`public/img/cosmic-background.jpg`) as a data-URL background; the midday tint gradient over it; "ISA23" in Quiapo (`app/fonts/QuiapoFree.ttf`, 180px, `#0e0642`); the tagline at 40px in `#352b60`. The default font is fine for the tagline.
- [ ] **Step 1: Implement and delete.**
- [ ] **Step 2: Verify**

Run: `grep -rn "prism\|pg-\|useMood\|theme-provider" app components lib --include=*.ts --include=*.tsx --include=*.css`
Expected: no matches.
Run: `npx tsc --noEmit && npm run lint && npm test && npm run build`
Expected: all clean; the build lists `/`, `/software`, `/photo-album`, `/equation`, `/unpublished-book`, `/opengraph-image`.
Open `/opengraph-image` in the browser: the sky with ISA23.

- [ ] **Step 3: Commit** `chore: remove Prism Glass; Live Sky OG image and README`

---

### Task 11: Final verification (ship gate)

- [ ] `npm test`, `npm run lint`, `npm run build`: all clean.
- [ ] At 390×844, each phase (fake the clock for sunrise/sunset by stubbing `Date.now` before the init script, or set `data-theme`): screenshot the top of the page next to the matching mockup. Fix any visible differences in order, copy, type, colour, orb position or spacing.
- [ ] At 320px wide: no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`), with a long Now line and Japanese text (Review Focus 5).
- [ ] Keyboard: Tab through the whole home page, every sheet and the dock; focus rings are visible; Escape closes sheets; the oracle result is announced.
- [ ] Reduced motion (emulated): nothing ambient moves, phase changes are instant, and the oracle cross-fades.
- [ ] No-JS proxy: with `reveal-live` and `js` removed, all content is visible.
- [ ] Network: on load there are no audio requests, and the Spotify cover is the oEmbed URL (or the fallback).
- [ ] Ship gate: `public/audio/ambience.*` exists and Isa has approved it.
- [ ] Hand off with superpowers:finishing-a-development-branch.
