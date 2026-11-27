import Link from "next/link";
import { Icon } from "@/components/live-sky/icons";
import { stagger } from "@/components/live-sky/stagger";

export default function NotFound() {
  return (
    <main className="ls-page ls-page--center">
      <section className="ls-card ls-404 ls-reveal" style={stagger(0)}>
        <p className="ls-page-title">∞ ≠ 404</p>
        <h1 className="ls-title">You&apos;ve wandered off the map</h1>
        <p className="ls-copy">This corner of the cosmos doesn&apos;t exist (yet). Let&apos;s find your way back.</p>
        <Link href="/" className="ls-btn-strong ls-press">
          <Icon name="arrow-right" size={16} flip /> Back to home
        </Link>
      </section>
    </main>
  );
}
