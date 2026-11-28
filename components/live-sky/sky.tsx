"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import { PHASES, phaseFor, readChoice, saveChoice, type Phase, type SkyChoice, type StorageLike } from "@/lib/sky";

// The live sky: which phase is showing, the visitor's Auto / Dawn / Dusk choice, and the
// backdrop layers. The pre-paint script (lib/sky.ts) has already set data-theme before
// React loads; this keeps it current while the page stays open.

type SkyState = { phase: Phase; choice: SkyChoice };
type Sky = SkyState & { setChoice(choice: SkyChoice): void };

const RECHECK_MS = 5 * 60_000;
const SERVER_STATE: SkyState = { phase: "midday", choice: "auto" };

// ---- a tiny store, so the first client render reads what the pre-paint script painted ----

let state: SkyState | null = null;
const listeners = new Set<() => void>();

function storage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function timeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function current(): SkyState {
  if (!state) {
    const painted = document.documentElement.dataset.theme as Phase | undefined;
    state = {
      phase: painted && PHASES.includes(painted) ? painted : "midday",
      choice: readChoice(storage()),
    };
  }
  return state;
}

function update(choice: SkyChoice) {
  const phase = phaseFor(choice, Date.now(), timeZone());
  document.documentElement.setAttribute("data-theme", phase);
  const prev = current();
  if (prev.phase === phase && prev.choice === choice) return;
  state = { phase, choice };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ---- provider ----

const SkyContext = createContext<Sky | null>(null);

function setChoice(choice: SkyChoice) {
  saveChoice(storage(), choice);
  update(choice);
}

export function SkyProvider({ children }: { children: ReactNode }) {
  const sky = useSyncExternalStore(subscribe, current, () => SERVER_STATE);

  // Drift with the day: re-check every 5 minutes and whenever the tab comes back.
  useEffect(() => {
    const recheck = () => update(current().choice);
    recheck();
    const timer = window.setInterval(recheck, RECHECK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") recheck();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Cross-fade phase changes, but only after the first paint and never under reduced motion.
  useEffect(() => {
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const apply = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) root.classList.remove("sky-fade");
      else frame = requestAnimationFrame(() => root.classList.add("sky-fade"));
    };
    apply();
    motion.addEventListener("change", apply);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", apply);
    };
  }, []);

  const value = useMemo(() => ({ ...sky, setChoice }), [sky]);
  return <SkyContext.Provider value={value}>{children}</SkyContext.Provider>;
}

export function useSky(): Sky {
  const sky = useContext(SkyContext);
  if (!sky) throw new Error("useSky must be used within SkyProvider");
  return sky;
}

// ---- backdrop ----

/** The fixed sky behind every page: cloud image, tint, stars, sun or moon, shooting star, status-bar fade. */
export function SkyBackdrop() {
  const { phase } = useSky();
  const orbs = useRef<HTMLDivElement>(null);
  const shooting = useRef<HTMLDivElement>(null);

  // The sun or moon drifts up a little as the page scrolls (at most 120px).
  useEffect(() => {
    const el = orbs.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      el.style.transform = `translate3d(0, ${-Math.min(window.scrollY * 0.08, 120)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // At night, a shooting star every 12–25 seconds while the tab is visible.
  useEffect(() => {
    const el = shooting.current;
    if (!el || phase !== "night" || prefersReducedMotion() || typeof el.animate !== "function") return;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(shoot, 12_000 + Math.random() * 13_000);
    };
    const shoot = () => {
      if (document.visibilityState === "visible") {
        const angle = 15 + Math.random() * 20;
        const rad = (angle * Math.PI) / 180;
        const x = window.innerWidth * (0.05 + Math.random() * 0.6);
        const y = window.innerHeight * (0.02 + Math.random() * 0.38);
        const dx = Math.cos(rad) * 300;
        const dy = Math.sin(rad) * 300;
        el.animate(
          [
            { transform: `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`, opacity: 0 },
            { opacity: 1, offset: 0.15 },
            { opacity: 0.9, offset: 0.7 },
            { transform: `translate3d(${x + dx}px, ${y + dy}px, 0) rotate(${angle}deg)`, opacity: 0 },
          ],
          { duration: 1000, easing: "ease-out" },
        );
      }
      schedule();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") schedule();
      else window.clearTimeout(timer);
    };
    schedule();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      el.getAnimations().forEach((animation) => animation.cancel());
    };
  }, [phase]);

  return (
    <>
      <div className="ls-sky" aria-hidden="true" />
      <div className="ls-tint" aria-hidden="true" />
      <div className="ls-stars ls-stars--a" aria-hidden="true" />
      <div className="ls-stars ls-stars--b" aria-hidden="true" />
      <div className="ls-stars ls-stars--c" aria-hidden="true" />
      <div className="ls-orbs" ref={orbs} aria-hidden="true">
        <div className="ls-orb-glow" />
        <div className="ls-orb" />
      </div>
      <div className="ls-shooting" ref={shooting} aria-hidden="true" />
      <div className="ls-fade" aria-hidden="true" />
    </>
  );
}
