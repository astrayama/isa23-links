import { Fragment } from "react";
import { now, questColor } from "@/lib/now";
import { parseInline } from "@/lib/inline-links";
import { formatAsOf } from "@/lib/now-updated";
import { site } from "@/lib/site";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/** Text from lib/now.ts with its [text](url) and bare links made clickable. */
function InlineText({ text }: { text: string }) {
  return parseInline(text).map((part, n) =>
    part.href ? (
      <a key={n} className="ls-inline-link" href={part.href} target="_blank" rel="noopener noreferrer">
        {part.text}
      </a>
    ) : (
      <Fragment key={n}>{part.text}</Fragment>
    ),
  );
}

/** What isa23 is up to: the quests in lib/now.ts, Watching / Seeking / Building, and when that file last changed. */
export function NowCard({ updated, i = 6 }: { updated: Date | null; i?: number }) {
  return (
    <section className="ls-card ls-reveal" style={stagger(i)} aria-labelledby="now-title">
      <div className="ls-row-head">
        <h2 className="ls-title" id="now-title">
          Now
        </h2>
        <a className="ls-view-all" href={site.sideQuests} target="_blank" rel="noopener noreferrer">
          View all quests <Icon name="arrow-up-right" size={14} />
        </a>
      </div>
      <div className="ls-quests">
        {now.quests.map((quest, index) => (
          <div className="ls-quest" key={quest.title}>
            <span className="ls-dot" style={{ background: questColor(quest, index) }} aria-hidden="true" />
            <div className="ls-grow">
              {quest.link ? (
                <a className="ls-row-title ls-quest-link" href={quest.link} target="_blank" rel="noopener noreferrer">
                  {quest.title}
                </a>
              ) : (
                <div className="ls-row-title">{quest.title}</div>
              )}
              <div className="ls-row-line">
                <InlineText text={quest.line} />
              </div>
            </div>
            {quest.link && (
              <a className="ls-arrow" href={quest.link} target="_blank" rel="noopener noreferrer" aria-hidden="true" tabIndex={-1}>
                <Icon name="arrow-up-right" size={15} />
              </a>
            )}
          </div>
        ))}
      </div>
      <hr className="ls-hair ls-hair--now" />
      {now.items.map((item) => (
        <div className="ls-item" key={item.label}>
          <b>{item.label}</b>
          <InlineText text={item.value} />
        </div>
      ))}
      {updated && <div className="ls-caption ls-asof">As of {formatAsOf(updated)}</div>}
    </section>
  );
}
