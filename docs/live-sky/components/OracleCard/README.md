# OracleCard

The featured card and the page's main job: a free daily card draw that leads straight into booking a paid tarot reading.

**Provides:** today's card (from the existing oracle deck), the booking URL `https://www.screenseiji.com/tarot`, and the price line.

**Rules:**
- It sits first, right under the header, in the spot Theo's countdown card holds.
- Before the draw: the card back (`brand-pink-soft` → `brand-pink` → plum gradient with the oracle star), `display-headline` "Draw your card", hint in `muted`.
- After the draw: the card face replaces the back, its name in `serif-title` and its message in `text-body`. The Book row stays.
- Book is the one `ls-btn-pink` on the page. Its arrow is up-right because it leaves the site.
- Price copy comes from the tarot page (written readings start at $10). Update it there first, then here.
