import type { DiscordNameStyle } from "@/lib/discord";

// The display name, drawn with the profile's Display Name Style.
// IDs: https://docs.discord.food/resources/user (display name font / effect)

// Only fonts the site loads (app/fonts.ts); anything else falls back to the body sans.
const NAME_FONTS: Record<number, string> = {
  13: "ls-font-gummy", // PLAYPEN_SANS, "Monkey Bars"
};

const EFFECT = { SOLID: 1, GRADIENT: 2, GLOW: 6, PRISM: 7, GUMMY: 8 } as const;

/**
 * Isa's name as Discord shows it. Gummy (her style) is four colours letter by letter, each
 * letter squashing and stretching in turn, always moving; it stops under reduced motion.
 */
export function DiscordDisplayName({ name, style }: { name: string; style?: DiscordNameStyle }) {
  if (!style) return <span className="ls-d-name-text">{name}</span>;

  const font = NAME_FONTS[style.fontId] ?? "";
  const { effectId, colors } = style;

  if (effectId === EFFECT.GUMMY) {
    return (
      <span className={`ls-gummy ${font}`}>
        <span className="sr-only">{name}</span>
        {Array.from(name).map((ch, i) => (
          <span key={i} aria-hidden="true" style={{ color: colors[i % colors.length], animationDelay: `${i * 90}ms` }}>
            {ch}
          </span>
        ))}
      </span>
    );
  }

  const gradient =
    colors.length > 1 && (effectId === EFFECT.GRADIENT || effectId === EFFECT.GLOW || effectId === EFFECT.PRISM);
  if (gradient) {
    return (
      <span
        className={`ls-d-name-text ls-d-name-text--gradient ${font}${effectId === EFFECT.PRISM ? " ls-name-shimmer" : ""}`}
        style={{ backgroundImage: `linear-gradient(90deg, ${colors.join(", ")})` }}
      >
        {name}
      </span>
    );
  }

  return (
    <span className={`ls-d-name-text ${font}`} style={{ color: colors[0] }}>
      {name}
    </span>
  );
}
