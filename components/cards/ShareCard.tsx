import type { CSSProperties } from "react";
import type { ThemeColors } from "@/lib/cards/themeColors";
import { isGlowing, type Tier } from "@/utils/player/prestige";
import {
  TILES_IN_ROW,
  type CardBadge,
  type CardContent,
  type CardFact,
  type CardTile,
} from "@/utils/share/cardContent";
import { CARD_HEIGHT, CARD_WIDTH } from "@/utils/share/shareLinks";

/*
 * Drawn on the server into a picture, which knows only inline styles and
 * flexbox. Chats show it about three times smaller, so text has to be large.
 */

export const TEXT_FONT = "Zalando Sans";
export const DISPLAY_FONT = "Zalando Sans Expanded";

/** Loaded pictures by their path in the public folder. */
export type Pictures = Record<string, string | undefined>;

interface ShareCardProps {
  content: CardContent;
  colors: ThemeColors;
  pictures: Pictures;
  /** Logo of the Hub. */
  logo?: string;
}

const PADDING = 44;
const FRAME = 4;
const TILE_GAP = 16;
const TILE_WIDTH =
  (CARD_WIDTH - 2 * PADDING - (TILES_IN_ROW - 1) * TILE_GAP) / TILES_IN_ROW;
const BADGE_HEIGHT = 48;
const NAME_WIDTH = 600;
const MAX_NAME_SIZE = 76;
/** Average width of a letter, as a part of the font size. */
const LETTER_WIDTH = 0.72;

const TIER_COLORS: Record<Tier, [color: string, soft: string]> = {
  none: ["muted", "surface"],
  white: ["ink", "surface"],
  green: ["tier-green", "tier-green-soft"],
  blue: ["tier-blue", "tier-blue-soft"],
  purple: ["tier-purple", "tier-purple-soft"],
  orange: ["tier-orange", "tier-orange-soft"],
  red: ["tier-red", "tier-red-soft"],
  gold: ["rank-gold", "rank-gold-soft"],
  pink: ["tag-pink", "tag-pink-soft"],
  cyan: ["tag-cyan", "tag-cyan-soft"],
};

/** Adds transparency, from 0 to 1, to a colour such as "#45d69b". */
const fade = (color: string, opacity: number): string =>
  `${color}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, "0")}`;

const getTierStyle = (colors: ThemeColors, tier: Tier) => {
  const [color, soft] = TIER_COLORS[tier].map((name) => colors[name]);
  const isPlain = tier === "none" || tier === "white";
  return {
    color,
    soft,
    line: isPlain ? colors.line : fade(color, isGlowing(tier) ? 0.62 : 0.38),
  };
};

const row: CSSProperties = { display: "flex", flexDirection: "row" };
const column: CSSProperties = { display: "flex", flexDirection: "column" };

export default function ShareCard({
  content,
  colors,
  pictures,
  logo,
}: ShareCardProps) {
  return (
    <div
      style={{
        ...column,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        // The frame is drawn inside the padding
        padding: PADDING - FRAME,
        justifyContent: "space-between",
        backgroundColor: colors.bg,
        backgroundImage: `linear-gradient(145deg, ${colors["accent-soft"]}, ${colors.bg} 52%, ${colors["accent-soft"]})`,
        border: `${FRAME}px solid ${fade(colors.accent, 0.55)}`,
        color: colors.ink,
        fontFamily: TEXT_FONT,
        fontWeight: 600,
      }}
    >
      <Header
        content={content}
        colors={colors}
        pictures={pictures}
        logo={logo}
      />
      <Facts facts={content.facts} colors={colors} />
      <Skills skills={content.skills} colors={colors} pictures={pictures} />
      {content.bosses.length > 0 && (
        <Bosses bosses={content.bosses} colors={colors} pictures={pictures} />
      )}
    </div>
  );
}

function Header({
  content: { name, tier, detail, badges },
  colors,
  pictures,
  logo,
}: ShareCardProps) {
  const size = Math.min(
    MAX_NAME_SIZE,
    Math.floor(NAME_WIDTH / (name.length * LETTER_WIDTH))
  );
  return (
    <div style={{ ...row, alignItems: "center", gap: 28 }}>
      <Ring name={name} tier={tier} colors={colors} />
      <div style={{ ...column, flexGrow: 1, flexBasis: 0, gap: 6 }}>
        <div style={{ ...row, justifyContent: "space-between" }}>
          <div
            style={{
              ...row,
              alignItems: "center",
              height: 80,
              fontFamily: DISPLAY_FONT,
              fontSize: size,
            }}
          >
            {name}
          </div>
          <Brand logo={logo} colors={colors} />
        </div>
        <div
          style={{
            ...row,
            // A badge that does not fit wraps out of sight
            flexWrap: "wrap",
            alignItems: "center",
            alignContent: "flex-start",
            gap: 14,
            height: BADGE_HEIGHT,
            overflow: "hidden",
          }}
        >
          <div
            style={{ fontSize: 32, marginRight: 8, color: colors["accent-text"] }}
          >
            {detail}
          </div>
          {badges.map((badge) => (
            <Badge
              key={badge.label}
              badge={badge}
              colors={colors}
              pictures={pictures}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const LOGO_SIZE = 72;
/** The file has wide empty edges, so it is drawn larger than its box. */
const LOGO_FILE_SIZE = 120;
const LOGO_OFFSET = (LOGO_SIZE - LOGO_FILE_SIZE) / 2;

function Brand({ logo, colors }: { logo?: string; colors: ThemeColors }) {
  return (
    <div style={{ ...row, alignItems: "center", gap: 10, height: LOGO_SIZE }}>
      <div style={{ fontSize: 28, color: colors["ink-soft"] }}>
        Idle Clans Hub
      </div>
      <div
        style={{
          display: "flex",
          position: "relative",
          width: LOGO_SIZE,
          height: LOGO_SIZE,
          overflow: "hidden",
        }}
      >
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt=""
            width={LOGO_FILE_SIZE}
            height={LOGO_FILE_SIZE}
            style={{ position: "absolute", left: LOGO_OFFSET, top: LOGO_OFFSET }}
          />
        )}
      </div>
    </div>
  );
}

const OCTAGON =
  "polygon(28% 0, 72% 0, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0 72%, 0 28%)";

/** First letter of the name, cut like a gemstone. */
function Ring({
  name,
  tier,
  colors,
}: {
  name: string;
  tier: Tier;
  colors: ThemeColors;
}) {
  const { color } = getTierStyle(colors, tier);
  return (
    <div
      style={{
        display: "flex",
        padding: 6,
        width: 132,
        height: 132,
        background: `linear-gradient(150deg, ${color}, ${fade(color, 0.4)})`,
        clipPath: OCTAGON,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: colors["surface-sunken"],
          clipPath: OCTAGON,
          color,
          fontFamily: DISPLAY_FONT,
          fontSize: 58,
        }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
    </div>
  );
}

function Badge({
  badge: { label, tier, picture },
  colors,
  pictures,
}: {
  badge: CardBadge;
  colors: ThemeColors;
  pictures: Pictures;
}) {
  const { color, soft, line } = getTierStyle(colors, tier);
  return (
    <div
      style={{
        ...row,
        alignItems: "center",
        gap: 10,
        height: BADGE_HEIGHT,
        padding: "0 18px",
        borderRadius: 10,
        border: `2px solid ${line}`,
        background: soft,
        color,
        fontSize: 27,
      }}
    >
      {picture && <Picture src={pictures[picture]} size={34} />}
      {label}
    </div>
  );
}

function Facts({ facts, colors }: { facts: CardFact[]; colors: ThemeColors }) {
  return (
    <div style={row}>
      {facts.map(({ name, value, tier }) => (
        <div key={name} style={{ ...column, flexGrow: 1, flexBasis: 0 }}>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontSize: 60,
              lineHeight: 1.1,
              color:
                tier && tier !== "none"
                  ? getTierStyle(colors, tier).color
                  : colors.ink,
            }}
          >
            {value}
          </div>
          <div style={{ fontSize: 30, color: colors.muted }}>{name}</div>
        </div>
      ))}
    </div>
  );
}

interface TilesProps {
  colors: ThemeColors;
  pictures: Pictures;
}

function Skills({
  skills,
  colors,
  pictures,
}: TilesProps & { skills: CardTile[] }) {
  return (
    <div style={{ ...row, gap: TILE_GAP }}>
      {skills.map(({ name, picture, value, tier }) => {
        const { color, soft, line } = getTierStyle(colors, tier);
        return (
          <div
            key={name}
            style={{
              ...column,
              width: TILE_WIDTH,
              gap: 4,
              padding: 12,
              borderRadius: 16,
              border: `2px solid ${line}`,
              background: isGlowing(tier)
                ? `linear-gradient(120deg, ${soft}, ${colors.surface})`
                : colors.surface,
            }}
          >
            <div style={{ ...row, alignItems: "center", gap: 10 }}>
              <Picture src={pictures[picture]} size={52} />
              <div style={{ fontSize: 40, fontWeight: 800, color }}>{value}</div>
            </div>
            <div style={{ fontSize: 28, color: colors["ink-soft"] }}>{name}</div>
          </div>
        );
      })}
    </div>
  );
}

/** One quiet row, so that the skills stay the most visible. */
function Bosses({
  bosses,
  colors,
  pictures,
}: TilesProps & { bosses: CardTile[] }) {
  return (
    <div style={{ ...row, gap: TILE_GAP }}>
      {bosses.map(({ name, picture, value, tier }) => (
        <div
          key={name}
          style={{
            ...row,
            width: TILE_WIDTH,
            alignItems: "center",
            gap: 10,
            // In line with the pictures of the skills
            paddingLeft: 12,
          }}
        >
          <Picture src={pictures[picture]} size={56} />
          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: getTierStyle(colors, tier).color,
            }}
          >
            {value}
          </div>
        </div>
      ))}
    </div>
  );
}

function Picture({ src, size }: { src?: string; size: number }) {
  const box = { width: size, height: size };
  if (!src) return <div style={box} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" {...box} style={{ objectFit: "contain" }} />
  );
}
