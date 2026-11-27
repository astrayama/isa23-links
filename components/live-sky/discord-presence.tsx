"use client";

/* eslint-disable @next/next/no-img-element -- Discord CDN emoji, album art and nameplate */
import { useReducedMotion } from "./use-reduced-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import type { AnimatedAsset } from "@/lib/discord";
import { activePlatforms, platformText, STATUS, usePresence } from "./presence";

const ACTIVITY_VERB: Record<number, string> = {
  0: "Playing",
  2: "Listening to",
  3: "Watching",
  5: "Competing in",
};

/**
 * The name row with Isa's Discord nameplate behind it. Like Discord, the nameplate is a
 * still that animates on hover or focus (never under reduced motion). Links to her profile.
 */
export function NamePlate({ href, nameplate, children }: { href: string; nameplate?: AnimatedAsset; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const plateRef = useRef<HTMLVideoElement>(null);
  const play = () => void plateRef.current?.play().catch(() => {});
  const pause = () => plateRef.current?.pause();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={play}
      onMouseLeave={pause}
      onFocus={play}
      onBlur={pause}
      className={`ls-plate${nameplate ? " ls-plate--art" : ""}`}
    >
      {nameplate && (
        <>
          <img src={nameplate.still} alt="" className="ls-plate__art" />
          {!reduceMotion && (
            <video
              ref={plateRef}
              src={nameplate.src}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="ls-plate__art ls-plate__video"
            />
          )}
        </>
      )}
      {children}
      <span className="sr-only"> (Discord profile, opens in a new tab)</span>
    </a>
  );
}

/** Live status, custom status and what Isa's doing right now, from Lanyard. */
export function PresenceMeta() {
  const presence = usePresence();
  if (!presence) return null;

  const status = STATUS[presence.discord_status];
  const platform = platformText(activePlatforms(presence));
  const custom = presence.activities.find((a) => a.type === 4);
  const activity = presence.activities.find((a) => a.type in ACTIVITY_VERB);
  const spotify = presence.listening_to_spotify ? presence.spotify : null;

  return (
    <div className="ls-d-meta">
      <span className="ls-d-status" style={{ "--sc": status.color } as CSSProperties}>
        <i aria-hidden="true" />
        {status.label}
        {platform && ` · on ${platform}`}
      </span>

      {custom && (custom.state || custom.emoji) && (
        <span className="ls-d-activity">
          {custom.emoji?.id ? (
            <img
              src={`https://cdn.discordapp.com/emojis/${custom.emoji.id}.webp?size=32${custom.emoji.animated ? "&animated=true" : ""}`}
              alt={custom.emoji.name}
              className="ls-d-emoji"
            />
          ) : (
            custom.emoji && <span aria-hidden="true">{custom.emoji.name}</span>
          )}
          {custom.state && <span className="ls-d-line">{custom.state}</span>}
        </span>
      )}

      {spotify ? (
        <span className="ls-d-activity">
          {spotify.album_art_url && <img src={spotify.album_art_url} alt="" className="ls-d-art" />}
          <span className="ls-d-line">
            Listening to <b>{spotify.song}</b> by {spotify.artist}
          </span>
        </span>
      ) : (
        activity && (
          <span className="ls-d-activity">
            <span className="ls-d-line">
              {ACTIVITY_VERB[activity.type]} <b>{activity.name}</b>
              {activity.details && ` · ${activity.details}`}
            </span>
          </span>
        )
      )}
    </div>
  );
}
