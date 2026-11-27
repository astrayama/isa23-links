import type { DiscordProfile } from "@/lib/discord";
import { site } from "@/lib/site";
import { socials } from "@/lib/links";
import { AnimatedImg } from "./avatar";
import { Icon } from "./icons";
import { ShareButton } from "./share-button";
import { stagger } from "./stagger";

/** The top of the home page: live Discord avatar, name, handle and server tag, tagline, bio, socials, share. */
export function ProfileHeader({ profile }: { profile: DiscordProfile }) {
  return (
    <header className="ls-header">
      <ShareButton className="ls-reveal" style={stagger(4)} />
      <AnimatedImg asset={profile.avatar} alt="isa23" wrapperClassName="ls-avatar ls-reveal" />
      <div className="ls-reveal" style={stagger(1)}>
        <h1 className="ls-name">{site.name}</h1>
        <div className="ls-handle">
          @{profile.username}
          {profile.tag && (
            <span className="ls-tag">
              {/* eslint-disable-next-line @next/next/no-img-element -- Discord CDN badge, 16px */}
              {profile.tag.badgeUrl && <img src={profile.tag.badgeUrl} alt="" width={14} height={14} />}
              {profile.tag.text}
            </span>
          )}
        </div>
      </div>
      <div className="ls-reveal" style={stagger(2)}>
        <p className="ls-tagline">{site.heroTagline}</p>
        <p className="ls-bio">{site.bio}</p>
      </div>
      <nav className="ls-socials ls-reveal" style={stagger(3)} aria-label="Social">
        {socials.map((link) => (
          <a
            key={link.href}
            className="ls-social ls-press"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
          >
            <Icon name={link.icon} size={20} />
          </a>
        ))}
      </nav>
    </header>
  );
}
