"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "./use-reduced-motion";
import { useRef, useState, type CSSProperties } from "react";
import { getDailyCard, type OracleCard as Card } from "@/lib/oracle";
import { site } from "@/lib/site";
import { Icon } from "./icons";
import { stagger } from "./stagger";

const FLIP = { type: "spring", duration: 0.7, bounce: 0.3 } as const;
const SPARKS = 8;

/**
 * The Daily Oracle. Tap the card and it turns over on a spring to today's card (a pink
 * face with the card's glyph), with a small burst of sparkles the first time. Then Book
 * catches the light once. Tap again to turn it back. Under reduced motion it cross-fades,
 * with no sparkles and no shimmer.
 */
export function OracleCard({ i = 5 }: { i?: number }) {
  const reduce = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  // Drawn on tap, in the visitor's own time zone, so it's their card for today.
  const [card, setCard] = useState<Card | null>(null);
  const [burst, setBurst] = useState(false);
  const [shimmer, setShimmer] = useState(false);
  const shimmered = useRef(false);

  const toggle = () => {
    const first = !card;
    if (first) setCard(getDailyCard());
    setRevealed((r) => !r);
    if (first && !reduce) {
      setBurst(true);
      if (!shimmered.current) {
        shimmered.current = true;
        setShimmer(true);
      }
    }
  };

  return (
    <section className="ls-card ls-reveal" style={stagger(i)} aria-label="Daily Oracle">
      <div className="ls-label">Daily Oracle</div>
      <button
        type="button"
        className="ls-oracle-top ls-oracle-btn"
        aria-pressed={revealed}
        aria-label={revealed ? "Turn today's card back over" : "Draw your card for today"}
        onClick={toggle}
      >
        <span className="ls-oracle-stage" aria-hidden="true">
          {/* The flip is the only thing framer drives. Under reduced motion motion.css pins it
              flat and cross-fades the two sides instead (keyed off aria-pressed), so nothing
              rendered here depends on the motion preference and hydration stays exact. */}
          <motion.span className="ls-oracle-flip" initial={false} animate={{ rotateY: revealed ? 180 : 0 }} transition={FLIP}>
            <span className="ls-oracle-art ls-oracle-side">
              <Icon name="oracle-star" size={30} />
            </span>
            <span className="ls-oracle-face ls-oracle-side">
              <span className="ls-oracle-glyph">{card?.glyph}</span>
            </span>
          </motion.span>
          {burst && (
            <span className="ls-sparks">
              {Array.from({ length: SPARKS }, (_, n) => (
                <span
                  key={n}
                  className="ls-spark"
                  style={{ "--a": `${(360 / SPARKS) * n + 12}deg`, "--n": n } as CSSProperties}
                  // The last spark leaves last; then the burst is done.
                  onAnimationEnd={n === SPARKS - 1 ? () => setBurst(false) : undefined}
                />
              ))}
            </span>
          )}
        </span>
        <span className="ls-oracle-text" aria-hidden="true">
          <span className={`ls-oracle-side-text${revealed ? "" : " is-shown"}`}>
            <span className="ls-oracle-head">Draw your card</span>
            <span className="ls-oracle-hint">tap to draw your card for today</span>
          </span>
          <span className={`ls-oracle-side-text${revealed ? " is-shown" : ""}`}>
            <span className="ls-title">{card?.name}</span>
            <span className="ls-oracle-drawn">{card?.message}</span>
          </span>
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {revealed && card ? `${card.name}. ${card.message}` : ""}
      </span>
      <hr className="ls-hair" />
      <div className="ls-oracle-cta">
        <div>
          <div className="ls-oracle-ask">{site.reading.ask}</div>
          <div className="ls-oracle-price">{site.reading.price}</div>
        </div>
        <a
          className={`ls-btn-pink ls-press${shimmer ? " is-shimmer" : ""}`}
          href={site.tarot}
          target="_blank"
          rel="noopener noreferrer"
          onAnimationEnd={() => setShimmer(false)}
        >
          Book <Icon name="arrow-up-right" size={15} />
        </a>
      </div>
    </section>
  );
}
