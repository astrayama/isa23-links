# FooterControls

The page's two settings, Sky and Ambience, and the sign-off line.

**Provides:** the sky override state and the ambience audio.

**Rules:**
- Sky is a three-way control: Auto (follows the visitor's clock), Dawn (forces `midday`), Dusk (forces `night`). The active option is `strong-bg`.
- Ambience plays a slow melody, soprano sax first, viola or string quartet as the fallback. It never autoplays; one tap starts it, one stops it.
- The sign-off sits on the sky, so it uses `.ls-on-sky` (`ink` with a soft `fade` shadow).
