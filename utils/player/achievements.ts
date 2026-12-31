import type { Player } from "@/types/player.types";
import { capitalize, formatNumber, pluralize } from "@/utils/format";
import { UPGRADE_CATEGORIES } from "@/utils/upgrades/constants/upgradeCategories";
import { MAX_TIERS } from "@/utils/upgrades/constants/upgradeTiers";
import {
  ARCANE_TOWER_FLOORS,
  countTrueMasters,
  getTotalLevel,
  MAX_TOTAL_LEVEL,
  type BossStats,
  type SkillStats,
} from "./playerStats";
import { getRankTier, type Tier } from "./prestige";

export type AchievementKind =
  | "rank"
  | "mastery"
  | "level"
  | "tower"
  | "place"
  | "upgrades";

export interface Achievement {
  kind: AchievementKind;
  title: string;
  tier: Tier;
}

/** What a player or a clan reached. */
export interface Progress {
  skills: SkillStats[];
  bosses: BossStats[];
  /** Place in the total level ranking. */
  rank?: number;
}

export interface PlayerProgress extends Progress {
  player: Player;
}

const TOP_RANK = 100;
const NOTABLE_RANK = 500;
/** Combat upgrades are common, so they only fill an otherwise short list. */
const MAX_BEFORE_UPGRADES = 3;

const getBestPlace = (skills: SkillStats[], bosses: BossStats[]) =>
  [...skills.map(({ name, rank }) => ({ name: capitalize(name), rank })), ...bosses]
    .filter((entry): entry is { name: string; rank: number } => Boolean(entry.rank))
    .sort((a, b) => a.rank - b.rank)[0];

const hasAllCombatUpgrades = ({ upgrades }: Player) =>
  UPGRADE_CATEGORIES.combat.every(
    (name) =>
      ((upgrades as unknown as Record<string, number>)?.[name] ?? 0) >=
      MAX_TIERS(name)
  );

/** What the player or the clan can be proud of, the rarest first. */
export const getAchievements = (
  { skills, bosses, rank }: Progress,
  player?: Player
): Achievement[] => {
  const achievements: Achievement[] = [];

  if (rank && rank <= TOP_RANK) {
    achievements.push({
      kind: "rank",
      title: `#${rank} ${player ? "in the game" : "among clans"}`,
      tier: "gold",
    });
  }

  const masters = countTrueMasters(skills);
  if (masters > 0) {
    achievements.push({
      kind: "mastery",
      title: `True Master in ${masters} ${pluralize(masters, "skill")}`,
      tier: "red",
    });
  }

  if (getTotalLevel(skills) >= MAX_TOTAL_LEVEL) {
    achievements.push({ kind: "level", title: "Every skill at 120", tier: "orange" });
  }

  if ((player?.pvmStats?.ArcaneTowerHighestFloor ?? 0) >= ARCANE_TOWER_FLOORS) {
    achievements.push({ kind: "tower", title: "Arcane Tower cleared", tier: "cyan" });
  }

  const best = getBestPlace(skills, bosses);
  if (best && best.rank <= NOTABLE_RANK) {
    achievements.push({
      kind: "place",
      title: `#${formatNumber(best.rank)} in ${best.name}`,
      tier: getRankTier(best.rank),
    });
  }

  if (
    player &&
    achievements.length <= MAX_BEFORE_UPGRADES &&
    hasAllCombatUpgrades(player)
  ) {
    achievements.push({ kind: "upgrades", title: "All combat upgrades", tier: "red" });
  }

  return achievements;
};

/** Colour of the frame around the profile: the best thing the player has. */
export const getProfileTier = ({ skills, rank }: Progress): Tier => {
  if (rank && rank <= TOP_RANK) return "gold";
  if (countTrueMasters(skills) > 0) return "red";
  if (getTotalLevel(skills) >= MAX_TOTAL_LEVEL) return "orange";
  return "purple";
};
