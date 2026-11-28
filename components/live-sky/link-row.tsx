import Link from "next/link";
import type { IconLink } from "@/lib/links";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/** A full-width glass link: icon on the left, label centred. */
export function LinkRow({ link, i }: { link: IconLink; i: number }) {
  const inner = (
    <>
      <span className="ls-link-icon" aria-hidden="true">
        <Icon name={link.icon} size={20} />
      </span>
      <span className="ls-link-label">{link.label}</span>
    </>
  );
  if (link.external) {
    return (
      <a className="ls-link ls-press ls-reveal" style={stagger(i)} href={link.href} target="_blank" rel="noopener noreferrer">
        {inner}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link className="ls-link ls-press ls-reveal" style={stagger(i)} href={link.href}>
      {inner}
    </Link>
  );
}
