import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/** The glass capsule at the top left of every subpage, back to the home page. */
export function BackLink({ label = "Back" }: { label?: string }) {
  return (
    <Link
      href="/"
      className="ls-back ls-press ls-reveal"
      style={stagger(0)}
      aria-label={label === "Back" ? "Back to home" : undefined}
    >
      <Icon name="arrow-right" size={16} flip />
      {label}
    </Link>
  );
}

/** A subpage's title card: a small label, the page title, and an optional lead line. */
export function PageHeader({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <header className="ls-card ls-page-head ls-reveal" style={stagger(1)}>
      <div className="ls-label">{label}</div>
      <h1 className="ls-page-title">{title}</h1>
      {children && <p className="ls-copy">{children}</p>}
    </header>
  );
}
