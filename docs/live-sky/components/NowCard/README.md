# NowCard

What isa23 is up to: a short list of quests with one line each, then Watching, Seeking and Building, then the As of date.

**Provides:** everything from `lib/now.ts` in the isa23-links repo, and nothing else:

```ts
export const now = {
  quests: [ // shown in this order; keep it to 3 or 4
    { title: "Critiquing", line: "Latest reviews: VisionQuest S1E7 and the film Forgotten Island.", link: "https://reviews.screenseiji.com" },
    { title: "Fitness", line: "tbh neglected this month" },
    { title: "Japanese", line: "できます." },
  ],
  items: [
    { label: "Watching", value: "The Remarried Empress | Talkville | Doomsday trailers" },
    { label: "Seeking", value: "kindred spirits + collaborators" },
    { label: "Building", value: "Pantheon" },
  ],
};
```

- `title` and `line` are required; `line` may hold `[text](url)` links. `link` is optional and adds the up-right arrow.
- Dot colours come from the quest's colour where one is set, else a fixed palette by position.
- The As of date is the last commit date of `lib/now.ts`, so it moves whenever a quest is edited.

**Rules:**
- Titles are `text-row-title` in `ink`; lines are `text-row-line` (11.5px) in `muted`. Keep lines to one short sentence.
- The As of date is `text-caption` (10.5px) in `asof`: grey, and smaller than the lines.
- Write lines in isa23's own voice and casing ("tbh neglected this month" stays lowercase). Japanese text falls back to Hiragino Sans or Noto Sans JP.
- View all quests links to the side quests page on screenseiji.com.
