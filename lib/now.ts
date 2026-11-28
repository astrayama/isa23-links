// What I'm up to right now: the Now card on the home page. Edit the strings
// whenever life shifts.
//
// Quests are hand-written here, shown in this order (keep it to 3 or 4). A
// quest's `line` and an item's `value` may hold [text](url) links. A quest without a `color` takes the
// palette colour for its position.
//
// No date to keep up to date: the card shows "As of <date>" from this file's
// last commit (see lib/now-updated.ts).

export type NowQuest = { title: string; line: string; link?: string; color?: string };
export type NowItem = { label: string; value: string };

export const now: { quests: NowQuest[]; items: NowItem[] } = {
  quests: [
    { title: "Critiquing", line: "Latest reviews: VisionQuest S1E7 and the film Forgotten Island.", link: "https://reviews.screenseiji.com", color: "#a3e635" },
    { title: "Fitness", line: "tbh neglected this month", color: "#f87171" },
    { title: "Japanese", line: "できます.", color: "#e0245e" },
  ],
  items: [
    { label: "Watching", value: "The Remarried Empress | Talkville | Doomsday trailers" },
    { label: "Seeking", value: "kindred spirits + collaborators" },
    { label: "Building", value: "Pantheon | [Shopify storefront](https://store.screenseiji.com/?utm_source=linkhub&utm_medium=referral&utm_content=now-card)" },
  ],
};

/** Dot colours for quests without one, by position. */
export const NOW_PALETTE: readonly string[] = [
  "#24bfb2", "#e8b860", "#60a5fa", "#f472b6", "#a3e635", "#fb923c", "#c084fc", "#f87171",
];

export function questColor(quest: NowQuest, index: number): string {
  return quest.color ?? NOW_PALETTE[index % NOW_PALETTE.length];
}
