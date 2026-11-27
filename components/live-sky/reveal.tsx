"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * The reveal contract. Every `.ls-reveal` rises in with CSS alone (`html.js .ls-reveal`,
 * motion.css), so nothing depends on this component to become visible. Once it runs, it
 * marks what's already on screen `is-in`, then adds `html.reveal-live`, which hides the
 * rest until each one scrolls into view and rises then (`is-in is-late`). If React never
 * hydrates, `reveal-live` never arrives and every card simply stays visible.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const pending = Array.from(document.querySelectorAll<HTMLElement>(".ls-reveal:not(.is-in)"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      pending.forEach((el) => el.classList.add("is-in"));
      root.classList.remove("reveal-live");
      return;
    }

    const below: HTMLElement[] = [];
    for (const el of pending) {
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) el.classList.add("is-in");
      else below.push(el);
    }
    root.classList.add("reveal-live");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in", "is-late");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    below.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
