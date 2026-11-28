# Sky

The live background: the cloud image, a tint and the sun or moon, set by the visitor's local time. It is the ground every other component sits on.

**Provides:** nothing. The page sets `data-theme` on `<html>` to `night`, `sunrise`, `midday` or `sunset`, and the sky, the glass and every text colour follow.

**Structure:** five fixed layers behind the content, back to front: `.ls-sky` (the cloud image `cosmic-background.jpg`, centre 30%, cover, with a per-phase filter), `.ls-tint` (a vertical gradient from `sky-top` through `sky-mid` and `sky-low` to `sky-bottom`), `.ls-stars` (night only), `.ls-orbs` with one `.ls-orb` (sun or moon, `orb-core` to `orb-edge`, glow `orb-glow`, halo `orb-halo`), and `.ls-fade` (the blurred strip under the status bar, `fade`).

**Choosing the phase:**
- Estimate sunrise and sunset for the visitor from their time zone and today's date. Never ask for location.
- `sunrise`: one hour before sunrise to 90 minutes after. `sunset`: 90 minutes before sunset to one hour after. `midday`: between the two. `night`: everything else.
- Re-check every 5 minutes so an open page drifts with the day. Cross-fade the tint over 2 seconds; skip the fade under `prefers-reduced-motion`.
- The footer's Sky control overrides it: Auto (the clock), Dawn (forces `midday`) or Dusk (forces `night`). Remember the choice on that device.

**Orb positions** (fixed to the viewport, so cards cover it as the page scrolls): moon top right at night, sun low on the left at sunrise, high on the left at midday, low on the right at sunset, peeking past the footer.

**Do:** keep the cloud image; only the tint changes. **Don't:** swap in a different sky image, animate clouds, or put text directly on the sky without `.ls-on-sky`.
