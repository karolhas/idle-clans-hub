import { TbMedal } from "react-icons/tb";
import { formatNumber } from "@/utils/format";
import { getRankTier } from "@/utils/player/prestige";

const MEDALS = 3;
const TOP_RANK = 100;

/** Place in a ranking; its colour says how high the place is. */
export default function Rank({ rank }: { rank?: number }) {
  if (!rank) return null;
  return (
    <span
      data-tier={getRankTier(rank)}
      className={`ic-rank ${rank <= MEDALS ? `ic-medal-${rank}` : ""}`}
    >
      {rank <= TOP_RANK && <TbMedal size={15} />}#{formatNumber(rank)}
    </span>
  );
}
