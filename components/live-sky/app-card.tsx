import Image from "next/image";
import { site } from "@/lib/site";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/** Anicca, Isa's chakra tracker for iPhone, with a link to the App Store. */
export function AppCard({ i = 8 }: { i?: number }) {
  const app = site.anicca;
  return (
    <section className="ls-card ls-reveal" style={stagger(i)} aria-labelledby="app-title">
      <div className="ls-app">
        <Image src="/img/anicca-icon.png" alt="" width={68} height={68} className="ls-app-icon" />
        <div>
          <div className="ls-label">{app.label}</div>
          <h2 className="ls-title ls-app-title" id="app-title">
            {app.name}
          </h2>
          <p className="ls-copy ls-app-tagline">{app.tagline}</p>
        </div>
      </div>
      <div className="ls-app-meta">
        {app.chips.map((chip) => (
          <span className="ls-chip" key={chip}>
            {chip}
          </span>
        ))}
      </div>
      <a className="ls-btn-strong ls-press" href={app.href} target="_blank" rel="noopener noreferrer">
        <Icon name="download" size={18} /> {app.cta}
        <span className="sr-only"> (opens the App Store in a new tab)</span>
      </a>
    </section>
  );
}
