import type { ReactNode } from "react";
import type { Tier } from "@/utils/player/prestige";
import Art from "./Art";

const PICTURE_SIZE = 40;

interface TileProps {
  tier: Tier;
  /** Path of a game picture. */
  picture: string;
  label: string;
  children: ReactNode;
}

/** One big number with a picture. */
export default function Tile({ tier, picture, label, children }: TileProps) {
  return (
    <div data-tier={tier} className="ic-tile">
      <Art src={picture} size={PICTURE_SIZE} />
      <div>
        <p className="ic-figure-sm">{children}</p>
        <p className="ic-small ic-soft">{label}</p>
      </div>
    </div>
  );
}
