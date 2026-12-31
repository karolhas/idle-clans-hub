import type { ClanCupStanding } from "@/types/clan.types";
import { formatBossName } from "@/utils/bosses/formatters/bossNameFormatter";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";

export type CupGroupId = "skills" | "kills" | "speed";

export interface CupResult {
  objective: string;
  label: string;
  image: string;
  rank: number;
  /** Score or time, ready to show. */
  result: string;
}

export interface CupGroup {
  id: CupGroupId;
  title: string;
  results: CupResult[];
}

const GROUP_TITLES: Record<CupGroupId, string> = {
  skills: "Skills",
  kills: "Bosses & Raids",
  speed: "Fastest Times",
};

const BOSS_OBJECTIVE = /^(.+?)(Kills|Completions|Speed)$/;
export const TOP_PLACE_LIMIT = 10;

/** Milliseconds as "8.56s", "1:47.08" or "1:02:03.45". */
export const formatCupTime = (milliseconds: number): string => {
  const hundredths = Math.floor(milliseconds / 10);
  const hours = Math.floor(hundredths / 360_000);
  const minutes = Math.floor((hundredths % 360_000) / 6_000);
  const seconds = ((hundredths % 6_000) / 100).toFixed(2);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${seconds.padStart(5, "0")}`;
  }
  return minutes > 0 ? `${minutes}:${seconds.padStart(5, "0")}` : `${seconds}s`;
};

const formatScore = (score: number, unit: string) =>
  `${Math.floor(score).toLocaleString("en-US")} ${unit}${
    unit !== "XP" && score !== 1 ? "s" : ""
  }`;

const parseStanding = (
  standing: ClanCupStanding,
): CupResult & { group: CupGroupId } => {
  const { objective, rank, score = 0, bestTime } = standing;

  if (SKILL_ORDER.includes(objective.toLowerCase())) {
    return {
      group: "skills",
      objective,
      label: objective,
      image: `/skills/${objective.toLowerCase()}.png`,
      rank,
      result: formatScore(score, "XP"),
    };
  }

  // Bloodmoon Massacre is the only one without a suffix: it counts waves
  const [, boss = objective, type = "Waves"] =
    objective.match(BOSS_OBJECTIVE) ?? [];
  const unit = type.slice(0, -1).toLowerCase();
  return {
    group: bestTime ? "speed" : "kills",
    objective,
    label: formatBossName(boss),
    image: `/pvmstats/${boss.toLowerCase()}.png`,
    rank,
    result: bestTime ? formatCupTime(bestTime.time) : formatScore(score, unit),
  };
};

/** Cup results split into groups, the best places first. */
export const getCupGroups = (standings: ClanCupStanding[]): CupGroup[] => {
  const results = standings
    .map(parseStanding)
    .sort((a, b) => a.rank - b.rank);

  return (Object.keys(GROUP_TITLES) as CupGroupId[])
    .map((id) => ({
      id,
      title: GROUP_TITLES[id],
      results: results.filter(({ group }) => group === id),
    }))
    .filter((group) => group.results.length > 0);
};

export const countTopPlaces = (standings: ClanCupStanding[]): number =>
  standings.filter(({ rank }) => rank <= TOP_PLACE_LIMIT).length;
