"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "./live-sky/use-reduced-motion";
import { apps, appTags, type AppEntry, type AppTag } from "@/lib/apps";
import { Icon } from "./live-sky/icons";
import { stagger } from "./live-sky/stagger";

type Filter = AppTag | "all";

// Cards reflowing between filters: a soft spring with a little give.
const SPRING = { type: "spring", duration: 0.55, bounce: 0.25 } as const;

/**
 * The Software gallery: filter chips over a grid of app cards. On first paint the cards
 * rise in with the page (the CSS reveal, so they show without JS). After a filter tap,
 * framer reflows the grid and cards that come back fade up into place. Under reduced
 * motion there is no reflow and no fade.
 */
export function AppGallery({ i = 2 }: { i?: number }) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  // Cards mounted after the first filter tap animate in with framer, not the CSS reveal:
  // the reveal observer only watches cards that were there on load.
  const [touched, setTouched] = useState(false);

  // only show tag chips that actually appear on an app
  const usedTags = useMemo(() => {
    const present = new Set<AppTag>();
    apps.forEach((a) => a.tags.forEach((t) => present.add(t)));
    return appTags.filter((t) => present.has(t.id));
  }, []);

  const pick = (f: Filter) => {
    setTouched(true);
    setFilter(f);
  };

  const visible = filter === "all" ? apps : apps.filter((a) => a.tags.includes(filter));

  return (
    <>
      <div role="group" aria-label="Filter apps" className="ls-sw-filters ls-reveal" style={stagger(i)}>
        <FilterChip active={filter === "all"} onClick={() => pick("all")}>
          All
        </FilterChip>
        {usedTags.map((t) => (
          <FilterChip key={t.id} active={filter === t.id} onClick={() => pick(t.id)}>
            {t.label}
          </FilterChip>
        ))}
      </div>

      <motion.div layout={!reduce} className="ls-sw-grid">
        {visible.map((app, n) => (
          <motion.div
            key={app.slug}
            layout={!reduce}
            initial={touched && !reduce ? { opacity: 0, scale: 0.96, y: 14 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...SPRING, delay: touched && !reduce ? 0.05 + n * 0.045 : 0 }}
          >
            <AppCard app={app} reveal={!touched} i={i + 1 + n} />
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`ls-chip ls-press${active ? " ls-chip--strong" : ""}`}
    >
      {children}
    </button>
  );
}

function AppCard({ app, reveal, i }: { app: AppEntry; reveal: boolean; i: number }) {
  const links = [...(app.href ? [{ label: "Open", href: app.href }] : []), ...(app.links ?? [])];
  return (
    <section
      aria-labelledby={`app-${app.slug}`}
      className={`ls-card ls-sw-card${reveal ? " ls-reveal" : ""}`}
      style={reveal ? stagger(i) : undefined}
    >
      <div className="ls-sw-head">
        <span className="ls-app-tile" aria-hidden="true">
          <Icon name={app.icon} size={24} />
        </span>
        <div className="ls-sw-name">
          <h2 className="ls-title" id={`app-${app.slug}`}>
            {app.name}
          </h2>
          <p className="ls-label">{app.descriptor}</p>
        </div>
      </div>
      <p className="ls-copy">{app.blurb}</p>

      {links.length > 0 && (
        <div className="ls-sw-links">
          {links.map((link, n) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`ls-chip ls-press${n === 0 ? " ls-chip--strong" : ""}`}
            >
              {link.label}
              <Icon name="arrow-up-right" size={14} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
