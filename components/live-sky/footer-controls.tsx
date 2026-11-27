"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "./use-reduced-motion";
import type { SkyChoice } from "@/lib/sky";
import { site } from "@/lib/site";
import { useAmbience } from "./ambience";
import { Icon } from "./icons";
import { useSky } from "./sky";
import { stagger } from "./stagger";

const SKY_OPTIONS: { value: SkyChoice; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "dawn", label: "Dawn" },
  { value: "dusk", label: "Dusk" },
];

/** The page's two settings, Sky (Auto follows the clock, Dawn is midday, Dusk is night) and Ambience, and the sign-off. */
export function FooterControls({ i = 16 }: { i?: number }) {
  const { choice, setChoice } = useSky();
  const ambience = useAmbience(site.ambienceSrc);
  const reduce = useReducedMotion();

  return (
    <footer className="ls-footer ls-reveal" style={stagger(i)}>
      <div className="ls-pills">
        <div className="ls-seg" role="group" aria-label="Sky">
          {SKY_OPTIONS.map((o) => (
            <button key={o.value} type="button" aria-pressed={choice === o.value} onClick={() => setChoice(o.value)}>
              {choice === o.value && (
                <motion.span
                  layoutId="sky-pill"
                  className="ls-seg__pill"
                  transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.2 }}
                />
              )}
              <span className="ls-seg__text">{o.label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="ls-chip ls-press ls-amb"
          aria-pressed={ambience.on}
          aria-busy={ambience.loading || undefined}
          onClick={ambience.toggle}
        >
          {ambience.on ? (
            <span className={`ls-bars${ambience.loading ? " is-loading" : ""}`} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Icon name="music" size={16} />
          )}
          Ambience
        </button>
      </div>
      <p className="ls-made ls-on-sky">⟡ made with cosmic energy by isa23 ⟡</p>
    </footer>
  );
}
