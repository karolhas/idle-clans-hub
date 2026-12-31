import type { CSSProperties } from "react";
import type { Tier } from "@/utils/player/prestige";

interface ProfileRingProps {
  name: string;
  /** Left out inside an element that already has a colour. */
  tier?: Tier;
  size?: number;
}

const LETTER_RATIO = 0.38;

/** Letter of the player in a glowing frame. */
export default function ProfileRing({ name, tier, size }: ProfileRingProps) {
  const ringStyle: CSSProperties | undefined = size
    ? { width: size, height: size }
    : undefined;
  return (
    <span
      aria-hidden="true"
      data-tier={tier}
      className="ic-ring ic-halo"
      style={ringStyle}
    >
      <b>
        <span
          className="ic-crest"
          style={size ? { fontSize: Math.round(size * LETTER_RATIO) } : undefined}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      </b>
    </span>
  );
}
