import type { CSSProperties, ReactNode } from "react";
import type { ThemeColors } from "@/lib/cards/themeColors";
import type {
  CardBadge,
  CardContent,
  CardFact,
  CardTile,
  GearTile,
} from "@/utils/share/cardContent";
import { CARD_HEIGHT, CARD_WIDTH } from "@/utils/share/shareLinks";
import { isGlowing, type Tier } from "@/utils/player/prestige";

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
  /** Gemstone of the theme. */
  gem?: string;
}

const PADDING = 28;
const FRAME = 4;
const GAP = 16;
const TILE_GAP = 8;
const SKILLS_IN_ROW = 7;
const BOSSES_IN_ROW = 8;
const NAME_WIDTH = 690;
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

const getTileStyle = (colors: ThemeColors, tier: Tier): CSSProperties => {
  const { soft, line } = getTierStyle(colors, tier);
  return {
    display: "flex",
    alignItems: "center",
    borderRadius: 12,
    border: `2px solid ${line}`,
    background: isGlowing(tier)
      ? `linear-gradient(120deg, ${soft}, ${colors.surface})`
      : colors.surface,
  };
};

const row: CSSProperties = { display: "flex", flexDirection: "row" };
const column: CSSProperties = { display: "flex", flexDirection: "column" };

export default function ShareCard({
  content,
  colors,
  pictures,
  gem,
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
      <Header content={content} colors={colors} gem={gem} />
      <Badges badges={content.badges} colors={colors} pictures={pictures} />
      <Facts facts={content.facts} colors={colors} />
      <Tiles
        tiles={content.skills}
        inRow={SKILLS_IN_ROW}
        height={86}
        pictureSize={48}
        valueSize={31}
        colors={colors}
        pictures={pictures}
      />
      {content.bosses.length > 0 && (
        <Tiles
          tiles={content.bosses}
          inRow={BOSSES_IN_ROW}
          height={76}
          pictureSize={42}
          valueSize={26}
          colors={colors}
          pictures={pictures}
        />
      )}
      {content.gear && (
        <Gear gear={content.gear} colors={colors} pictures={pictures} />
      )}
      {content.leaders && <Leaders {...content.leaders} colors={colors} />}
    </div>
  );
}

function Header({
  content: { name, tier, details },
  colors,
  gem,
}: Omit<ShareCardProps, "pictures">) {
  const size = Math.min(
    MAX_NAME_SIZE,
    Math.floor(NAME_WIDTH / (name.length * LETTER_WIDTH))
  );
  return (
    <div style={{ ...row, alignItems: "center", gap: 26 }}>
      <Ring name={name} tier={tier} colors={colors} />
      <div style={{ ...column, flexGrow: 1, gap: 2 }}>
        <div style={{ ...row, justifyContent: "space-between" }}>
          <div
            style={{
              height: 88,
              display: "flex",
              alignItems: "center",
              fontFamily: DISPLAY_FONT,
              fontSize: size,
            }}
          >
            {name}
          </div>
          <div style={{ ...row, alignItems: "center", gap: 12, height: 64 }}>
            <div style={{ fontSize: 28, color: colors["accent-text"] }}>
              Idle Clans Hub
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gem} alt="" width={56} height={56} />
          </div>
        </div>
        <div
          style={{
            ...row,
            gap: 28,
            height: 36,
            overflow: "hidden",
            flexWrap: "wrap",
            fontSize: 27,
            lineHeight: "36px",
            color: colors["ink-soft"],
          }}
        >
          {details.map((detail, index) => (
            <div
              key={detail}
              style={{ color: index === 0 ? colors["accent-text"] : undefined }}
            >
              {detail}
            </div>
          ))}
        </div>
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
        width: 128,
        height: 128,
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
          fontSize: 56,
        }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
    </div>
  );
}

/** One row; the badges that don't fit wrap under it and are not seen. */
function Badges({
  badges,
  colors,
  pictures,
}: {
  badges: CardBadge[];
  colors: ThemeColors;
  pictures: Pictures;
}) {
  if (badges.length === 0) return null;
  return (
    <div
      style={{
        ...row,
        flexWrap: "wrap",
        columnGap: TILE_GAP,
        height: 48,
        overflow: "hidden",
      }}
    >
      {badges.map(({ label, tier, picture }) => (
        <Badge key={label} tier={tier} colors={colors}>
          {picture && <Picture src={pictures[picture]} size={34} />}
          {label}
        </Badge>
      ))}
    </div>
  );
}

function Badge({
  tier,
  colors,
  children,
}: {
  tier: Tier;
  colors: ThemeColors;
  children: ReactNode;
}) {
  const { color, soft, line } = getTierStyle(colors, tier);
  return (
    <div
      style={{
        ...row,
        alignItems: "center",
        gap: 10,
        height: 48,
        padding: "0 18px",
        borderRadius: 10,
        border: `2px solid ${line}`,
        background: soft,
        color,
        fontSize: 26,
      }}
    >
      {children}
    </div>
  );
}

function Leaders({
  leader,
  deputies,
  colors,
}: {
  leader?: string;
  deputies: string[];
  colors: ThemeColors;
}) {
  const label: CSSProperties = { fontSize: 26, color: colors.muted };
  return (
    <div
      style={{
        ...row,
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: 12,
        height: 48,
        overflow: "hidden",
      }}
    >
      {leader && <div style={label}>Leader</div>}
      {leader && (
        <Badge tier="gold" colors={colors}>
          {leader}
        </Badge>
      )}
      {deputies.length > 0 && (
        <div style={{ ...label, marginLeft: leader ? 16 : 0 }}>Deputies</div>
      )}
      {deputies.map((name) => (
        <Badge key={name} tier="purple" colors={colors}>
          {name}
        </Badge>
      ))}
    </div>
  );
}

function Facts({ facts, colors }: { facts: CardFact[]; colors: ThemeColors }) {
  return (
    <div style={{ ...row, justifyContent: "space-between", gap: GAP }}>
      {facts.map(({ name, value, tier }) => (
        <div key={name} style={{ ...column, flexGrow: 1, flexBasis: 0 }}>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontSize: 40,
              lineHeight: 1.1,
              color:
                tier && tier !== "none"
                  ? getTierStyle(colors, tier).color
                  : colors.ink,
            }}
          >
            {value}
          </div>
          <div style={{ fontSize: 26, color: colors.muted }}>{name}</div>
        </div>
      ))}
    </div>
  );
}

interface TilesProps {
  tiles: CardTile[];
  inRow: number;
  height: number;
  pictureSize: number;
  valueSize: number;
  colors: ThemeColors;
  pictures: Pictures;
}

function Tiles({
  tiles,
  inRow,
  height,
  pictureSize,
  valueSize,
  colors,
  pictures,
}: TilesProps) {
  const contentWidth = CARD_WIDTH - 2 * PADDING;
  const width = Math.floor((contentWidth - (inRow - 1) * TILE_GAP) / inRow);
  return (
    <div style={{ ...row, flexWrap: "wrap", gap: TILE_GAP }}>
      {tiles.map(({ picture, value, note, tier }) => (
        <div
          key={picture}
          style={{
            ...getTileStyle(colors, tier),
            width,
            height,
            gap: 6,
            paddingLeft: 6,
            opacity: tier === "none" ? 0.6 : 1,
          }}
        >
          <Picture src={pictures[picture]} size={pictureSize} />
          <div style={column}>
            <div
              style={{
                fontWeight: 800,
                fontSize: valueSize,
                lineHeight: 1.1,
                color: getTierStyle(colors, tier).color,
              }}
            >
              {value}
            </div>
            {note && (
              <div
                style={{ fontSize: 22, lineHeight: 1.15, color: colors.muted }}
              >
                {note}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Gear({
  gear,
  colors,
  pictures,
}: {
  gear: GearTile[];
  colors: ThemeColors;
  pictures: Pictures;
}) {
  return (
    <div style={{ ...row, justifyContent: "space-between" }}>
      {gear.map(({ picture, tier }, index) => (
        <div
          key={index}
          style={{
            ...getTileStyle(colors, tier),
            justifyContent: "center",
            width: 68,
            height: 68,
            background: colors["surface-sunken"],
          }}
        >
          {picture && <Picture src={pictures[picture]} size={54} />}
        </div>
      ))}
    </div>
  );
}

function Picture({ src, size }: { src?: string; size: number }): ReactNode {
  const box = { width: size, height: size };
  if (!src) return <div style={box} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" {...box} style={{ objectFit: "contain" }} />
  );
}
