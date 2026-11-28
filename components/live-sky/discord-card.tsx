/* eslint-disable @next/next/no-img-element -- Discord CDN art (tag badge, server icon) */
import type { CSSProperties } from "react";
import type { DiscordProfile } from "@/lib/discord";
import { AnimatedImg, Avatar } from "./avatar";
import { DiscordDisplayName } from "./discord-name";
import { NamePlate, PresenceMeta } from "./discord-presence";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/**
 * Isa's live Discord profile in a glass card: her real banner, decorated avatar with live
 * status, nameplate, Gummy name and server tag, presence, and the server invite.
 */
export function DiscordCard({ profile, i = 14 }: { profile: DiscordProfile; i?: number }) {
  const { server } = profile;
  const bannerStyle = !profile.banner && profile.bannerColor ? ({ background: profile.bannerColor } as CSSProperties) : undefined;

  return (
    <section className="ls-card ls-discord ls-reveal" style={stagger(i)} aria-label="Discord profile">
      <div className={`ls-banner${profile.banner ? " ls-banner--art" : ""}`} style={bannerStyle}>
        {profile.banner && <AnimatedImg asset={profile.banner} alt="" wrapperClassName="ls-banner__art" />}
        <span className="ls-badge">
          <Icon name="brand-discord" size={14} /> Discord
        </span>
      </div>

      <div className="ls-d-body">
        <Avatar
          className="ls-d-av"
          avatar={profile.avatar}
          decoration={profile.decoration}
          alt={`${profile.displayName}'s Discord avatar`}
          size={76}
        />

        <NamePlate href={profile.profileUrl} nameplate={profile.nameplate}>
          <DiscordDisplayName name={profile.displayName} style={profile.nameStyle} />
          {profile.tag && (
            <span className="ls-tag">
              {profile.tag.badgeUrl && <img src={profile.tag.badgeUrl} alt="" />}
              <span className="sr-only">server tag </span>
              {profile.tag.text}
            </span>
          )}
        </NamePlate>

        <PresenceMeta />

        <div className="ls-server">
          {server.iconUrl ? (
            <img src={server.iconUrl} alt="" className="ls-s-icon" />
          ) : (
            <span className="ls-s-icon ls-s-icon--blank" aria-hidden="true">
              <Icon name="brand-discord" size={20} />
            </span>
          )}
          <div className="ls-grow">
            <div className="ls-row-title">{server.name}</div>
            {server.memberCount != null && (
              <div className="ls-row-line">
                {server.onlineCount != null && `${server.onlineCount} online · `}
                {server.memberCount} {server.memberCount === 1 ? "member" : "members"}
              </div>
            )}
          </div>
          <a
            className="ls-join ls-press"
            href={server.inviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Join ${server.name} on Discord`}
          >
            Join
          </a>
        </div>
      </div>
    </section>
  );
}
