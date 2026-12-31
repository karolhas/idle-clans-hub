"use client";

import { TbTrophy } from "react-icons/tb";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import { useNextRankQuery } from "@/hooks/queries/useNextRankQuery";
import type { GameMode } from "@/types/leaderboard.types";
import type { Player } from "@/types/player.types";
import { capitalize, formatNumber } from "@/utils/format";
import { getRankTargets, type RankTarget } from "@/utils/player/goals";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import {
  getTotalLevel,
  type SkillStats,
} from "@/utils/player/playerStats";
import PanelLink from "./PanelLink";

const SKILL_ROWS = 2;
const TOTAL = "total_level";

interface NextRanksProps {
  player: Player;
  skills: SkillStats[];
  rank?: number;
}

/** How much XP the next place in the rankings costs. */
export default function NextRanks({ player, skills, rank }: NextRanksProps) {
  const targets = getRankTargets(skills, rank, SKILL_ROWS);
  if (targets.length === 0) return null;

  return (
    <Panel
      title="Next rank up"
      action={<PanelLink href="/rankings">Rankings</PanelLink>}
    >
      <ul>
        {targets.map((target) => (
          <RankRow
            key={target.stat}
            {...target}
            gameMode={toLeaderboardMode(player.gameMode)}
            totalLevel={getTotalLevel(skills)}
          />
        ))}
      </ul>
    </Panel>
  );
}

interface RankRowProps extends RankTarget {
  gameMode: GameMode;
  totalLevel: number;
}

function RankRow({ stat, rank, xp, gameMode, totalLevel }: RankRowProps) {
  const { data: next } = useNextRankQuery(gameMode, stat, rank);
  const isTotal = stat === TOTAL;

  const getDistance = () => {
    if (!next) return "…";
    // Total level decides first, XP only between equal levels
    const levels = isTotal ? next.level - totalLevel : 0;
    if (levels > 0) return `${levels} ${levels === 1 ? "level" : "levels"}`;
    return `${formatNumber(Math.max(1, next.exp - xp))} XP`;
  };

  return (
    <li className="ic-line">
      {isTotal ? (
        <span className="flex w-8 justify-center text-ink-soft">
          <TbTrophy size={26} />
        </span>
      ) : (
        <Pic src={`/skills/${stat}.png`} size={32} />
      )}
      <span className="min-w-0">
        <span className="ic-strong block leading-5">
          {isTotal ? "Total level" : capitalize(stat)}
        </span>
        <span className="ic-small ic-muted">
          #{formatNumber(rank)} to #{formatNumber(rank - 1)}
        </span>
      </span>
      <span className="ic-strong ml-auto whitespace-nowrap">
        {getDistance()}
      </span>
    </li>
  );
}
