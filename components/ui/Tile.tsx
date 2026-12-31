import type { ReactNode } from "react";
import type { Tier } from "@/utils/player/prestige";

interface TileProps {
  tier: Tier;
  icon: ReactNode;
  label: string;
  children: ReactNode;
}

/** One big number with an icon in its colour. */
export default function Tile({ tier, icon, label, children }: TileProps) {
  return (
    <div data-tier={tier} className="ic-tile">
      {icon}
      <div>
        <p className="ic-figure-sm">{children}</p>
        <p className="ic-small ic-soft">{label}</p>
      </div>
    </div>
  );
}
