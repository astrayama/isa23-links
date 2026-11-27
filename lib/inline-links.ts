// Splits a line of hand-written text into plain text and links, so a Now quest
// can say "Latest reviews: [VisionQuest](https://…)" and get a real link.
// Moved from the old Side Quests feed parser.

export type InlineSegment = { text: string; href?: string };

const HTTP_URL = /^https?:\/\/\S+$/i;
// [text](url) — the url may hold one level of balanced parentheses — or a bare URL.
const INLINE = /\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))*)\)|(https?:\/\/[^\s<>"]+)/g;

/** Plain text and links ([text](url) or a bare http(s) URL). Non-http links stay plain text. */
export function parseInline(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const pushText = (value: string) => {
    if (!value) return;
    const last = segments[segments.length - 1];
    if (last && last.href === undefined) last.text += value;
    else segments.push({ text: value });
  };

  const pattern = new RegExp(INLINE.source, "g");
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    pushText(text.slice(cursor, match.index));
    if (match[3] !== undefined) {
      const url = trimUrl(match[3]);
      segments.push({ text: url, href: url });
      cursor = match.index + url.length;
      pattern.lastIndex = cursor;
    } else {
      const [, label, href] = match;
      if (HTTP_URL.test(href)) segments.push({ text: label, href });
      else pushText(label);
      cursor = match.index + match[0].length;
    }
  }
  pushText(text.slice(cursor));
  return segments;
}

/** Drops trailing punctuation, and a closing paren the URL never opened. */
function trimUrl(url: string): string {
  let end = url.length;
  while (end > 0) {
    const char = url[end - 1];
    if (".,;:!?'\"".includes(char)) {
      end--;
    } else if (char === ")") {
      const head = url.slice(0, end);
      if (head.split("(").length >= head.split(")").length) break;
      end--;
    } else {
      break;
    }
  }
  return url.slice(0, end);
}
