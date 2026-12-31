import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import {
  getMasteryProgress,
  getTotalXp,
  type BossStats,
  type SkillStats,
} from "./playerStats";
import { getNextKillTier, TRUE_MASTER_XP } from "./prestige";

/** Levels that every skill needs for the next completionist cape. */
const CAPE_LEVELS = [90, 100, 110, 120];

export interface PlayerGoal {
  /** Null once every skill is at the highest level: only 500M XP is left. */
  level: number | null;
  /** Tier of the cape that waits at the goal. */
  capeTier: number;
  /** XP that each skill needs. */
  skillXp: number;
  done: SkillStats[];
  /** Skills below the goal, the closest first. */
  left: SkillStats[];
  xpLeft: number;
  /** From 0 to 100. */
  progress: number;
}

const createGoal = (
  skills: SkillStats[],
  level: number | null,
  capeTier: number,
  skillXp: number
): PlayerGoal => {
  const left = skills
    .filter(({ xp }) => xp < skillXp)
    .sort((a, b) => b.xp - a.xp);
  const xpLeft = left.reduce((sum, { xp }) => sum + skillXp - xp, 0);
  return {
    level,
    capeTier,
    skillXp,
    done: skills.filter(({ xp }) => xp >= skillXp),
    left,
    xpLeft,
    progress: 100 - (xpLeft / (skills.length * skillXp)) * 100,
  };
};

/** The next cape, or 500M XP in every skill for players who have them all. */
export const getGoal = (skills: SkillStats[]): PlayerGoal => {
  const next = CAPE_LEVELS.findIndex((level) =>
    skills.some((skill) => skill.level < level)
  );
  if (next < 0) {
    return createGoal(skills, null, CAPE_LEVELS.length, TRUE_MASTER_XP);
  }
  const level = CAPE_LEVELS[next];
  return createGoal(skills, level, next + 1, getXpForLevel(level));
};

/** True when nothing but places in the rankings is left. */
export const isGoalReached = (skills: SkillStats[]): boolean =>
  getMasteryProgress(skills) >= 100;

/** Bosses closest to their next colour. */
export const getBossMilestones = (
  bosses: BossStats[],
  count: number
): BossStats[] => {
  const getProgress = ({ kills }: BossStats) =>
    getNextKillTier(kills)?.progress ?? 0;
  return bosses
    .filter(({ kills }) => kills > 0 && getNextKillTier(kills))
    .sort((a, b) => getProgress(b) - getProgress(a))
    .slice(0, count);
};

export interface RankTarget {
  /** Name in the rankings API. */
  stat: string;
  rank: number;
  xp: number;
}

/** The best places that can still get better, and the total XP. */
export const getRankTargets = (
  skills: SkillStats[],
  totalRank: number | undefined,
  count: number
): RankTarget[] => {
  const targets: RankTarget[] = skills
    .flatMap(({ name, rank, xp }) =>
      // Players at 500M XP stay in the order they got there
      rank && rank > 1 && xp < TRUE_MASTER_XP ? [{ stat: name, rank, xp }] : []
    )
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count);
  if (totalRank && totalRank > 1) {
    targets.push({
      stat: "total_level",
      rank: totalRank,
      xp: getTotalXp(skills),
    });
  }
  return targets;
};
