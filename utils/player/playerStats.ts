import type {
  LeaderboardProfile,
  LeaderboardProfileField,
} from "@/types/leaderboard.types";
import type { PvmStats } from "@/types/pvm.types";
import {
  getLevel,
  getXpForLevel,
} from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { categorizeBosses } from "@/utils/bosses/calculations/bossCategorizer";
import { formatBossName } from "@/utils/bosses/formatters/bossNameFormatter";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";
import { ticksToDate } from "@/utils/rankings";
import { TRUE_MASTER_XP } from "./prestige";

export const ARCANE_TOWER_FLOORS = 50;
export const MAX_TOTAL_LEVEL = SKILL_ORDER.length * MAX_LEVEL;

export interface SkillStats {
  name: string;
  xp: number;
  level: number;
  rank?: number;
  /** When the skill reached 500M XP. */
  masteredAt?: Date;
}

/** All skills in the order of the game. */
export const getSkillStats = (
  experiences: Record<string, number> | null | undefined,
  ranking: LeaderboardProfile | null | undefined
): SkillStats[] =>
  SKILL_ORDER.map((name) => {
    const xp = experiences?.[name] ?? 0;
    const field: LeaderboardProfileField | undefined = ranking?.fields?.[name];
    return {
      name,
      xp,
      level: getLevel(xp),
      rank: field?.rank,
      masteredAt:
        xp >= TRUE_MASTER_XP ? ticksToDate(field?.expCapDate) : undefined,
    };
  });

export const getTotalLevel = (skills: SkillStats[]): number =>
  skills.reduce((sum, { level }) => sum + level, 0);

export const getTotalXp = (skills: SkillStats[]): number =>
  skills.reduce((sum, { xp }) => sum + xp, 0);

export const countTrueMasters = (skills: SkillStats[]): number =>
  skills.filter(({ xp }) => xp >= TRUE_MASTER_XP).length;

/** Part of 500M XP in every skill, from 0 to 100. */
export const getMasteryProgress = (skills: SkillStats[]): number => {
  const counted = skills.reduce(
    (sum, { xp }) => sum + Math.min(xp, TRUE_MASTER_XP),
    0
  );
  return (counted / (skills.length * TRUE_MASTER_XP)) * 100;
};

/** Way through the current level, from 0 to 100. */
export const getLevelProgress = ({ xp, level }: SkillStats): number => {
  if (level >= MAX_LEVEL) return 100;
  const start = getXpForLevel(level);
  return ((xp - start) / (getXpForLevel(level + 1) - start)) * 100;
};

export type BossGroup = "bosses" | "eliteBosses" | "clanBosses" | "raids";

export interface BossStats {
  /** Key in the game's API, such as "GuardiansOfTheCitadel". */
  id: string;
  name: string;
  image: string;
  group: BossGroup;
  kills: number;
  unit: "kill" | "wave" | "clear";
  rank?: number;
}

const getUnit = (id: string, group: BossGroup): BossStats["unit"] => {
  if (id === "BloodmoonMassacre") return "wave";
  return group === "raids" ? "clear" : "kill";
};

/** "GuardiansOfTheCitadel" is "guardians_of_the_citadel" in the rankings. */
const toRankingField = (id: string) =>
  id.replace(/(?!^)([A-Z])/g, "_$1").toLowerCase();

/** Every boss and raid, most kills first. */
export const getBossStats = (
  stats: PvmStats,
  ranking: LeaderboardProfile | null | undefined
): BossStats[] =>
  Object.entries(categorizeBosses(stats))
    .flatMap(([group, bosses]) =>
      Object.entries(bosses as Record<string, number>).map(([id, kills]) => ({
        id,
        name: formatBossName(id).replace(/ (Of|The) /g, (word) =>
          word.toLowerCase()
        ),
        image: `/pvmstats/${id.toLowerCase()}.png`,
        group: group as BossGroup,
        kills,
        unit: getUnit(id, group as BossGroup),
        rank: ranking?.fields?.[toRankingField(id)]?.rank,
      }))
    )
    .sort((a, b) => b.kills - a.kills);
