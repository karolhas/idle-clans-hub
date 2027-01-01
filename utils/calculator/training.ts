import { getLevel, getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { LEVEL_TO_XP } from "@/utils/gamedata/calculator-constants";
import type { CombatResult, DamageType } from "./combatCalculator";
import { TRUE_MASTER_LEVEL } from "./targetLevel";

// Styles: https://idleclans.wiki/w/Beginner_Guide, "Leveling combat"

/** Skills that share the XP of an attack. */
export type TrainedSkill =
  | "attack"
  | "strength"
  | "defence"
  | "archery"
  | "magic";

export type GoalSkill = TrainedSkill | "health" | "exterminating";

export interface Training {
  /** "any" when it does not matter which combat skill gets the XP. */
  skill: GoalSkill | "any";
  /** The Mixed style splits the XP between all skills of the weapon. */
  mixed: boolean;
}

const MIXED_SKILLS: Record<DamageType, TrainedSkill[]> = {
  melee: ["attack", "strength", "defence"],
  archery: ["archery", "defence"],
  magic: ["magic", "defence"],
};
/** Skills that can get all of the XP. */
const FOCUSED_SKILLS: Record<DamageType, TrainedSkill[]> = {
  melee: ["attack", "strength", "defence"],
  archery: ["archery"],
  magic: ["magic"],
};

const isTrainedSkill = (skill: Training["skill"]): skill is TrainedSkill =>
  skill !== "any" && skill !== "health" && skill !== "exterminating";

/**
 * Share of the combat XP that each skill gets. Undefined when the weapon can't
 * train the skill in this style; empty when the skill is left open.
 */
export function getTrainingShares(
  type: DamageType,
  { skill, mixed }: Training
): Partial<Record<TrainedSkill, number>> | undefined {
  const skills = (mixed ? MIXED_SKILLS : FOCUSED_SKILLS)[type];
  if (isTrainedSkill(skill) && !skills.includes(skill)) return undefined;
  if (mixed) {
    return Object.fromEntries(skills.map((name) => [name, 1 / skills.length]));
  }
  return isTrainedSkill(skill) ? { [skill]: 1 } : {};
}

/** Name of the style in the game, when the choice decides it. */
export function getStyleName({ skill, mixed }: Training): string | undefined {
  if (mixed) return "Mixed";
  if (!isTrainedSkill(skill)) return undefined;
  if (skill === "strength") return "Aggressive";
  return skill === "defence" ? "Defensive" : "Accurate";
}

/** XP per hour of every skill that is known to get some. */
export function getSkillXpPerHour(
  result: CombatResult,
  type: DamageType,
  training: Training
): Partial<Record<GoalSkill, number>> {
  const shares = getTrainingShares(type, training) ?? {};
  return {
    ...Object.fromEntries(
      Object.entries(shares).map(([skill, share]) => [
        skill,
        result.xpPerHour * share,
      ])
    ),
    health: result.healthXpPerHour,
    ...(result.exterminatingXpPerHour > 0 && {
      exterminating: result.exterminatingXpPerHour,
    }),
  };
}

/** XP per hour that counts towards the goal; 0 when the gear can't train it. */
export function getGoalXpPerHour(
  result: CombatResult,
  type: DamageType,
  training: Training
): number {
  if (!getTrainingShares(type, training)) return 0;
  if (training.skill === "any") return result.xpPerHour;
  return getSkillXpPerHour(result, type, training)[training.skill] ?? 0;
}

const MAX_XP = LEVEL_TO_XP[TRUE_MASTER_LEVEL];

/** XP from the profile, unless another level was typed. */
export const getStartXp = (profileXp: number, level: number): number =>
  getLevel(profileXp) === level ? profileXp : getXpForLevel(level);

export const getFirstTarget = (xp: number): number =>
  Math.min(getLevel(xp) + 1, TRUE_MASTER_LEVEL);

export interface GoalProgress {
  xpNeeded: number;
  hours: number;
  kills: number;
  skills: {
    skill: GoalSkill;
    gained: number;
    from: number;
    to: number;
  }[];
}

/** Undefined when this fight gives no XP towards the goal. */
export function getGoalProgress(
  skill: GoalSkill,
  target: number,
  startXp: Record<GoalSkill, number>,
  xpPerHour: Partial<Record<GoalSkill, number>>,
  killsPerHour: number
): GoalProgress | undefined {
  const perHour = xpPerHour[skill];
  if (!perHour) return undefined;
  const xpNeeded = Math.max(0, LEVEL_TO_XP[target] - startXp[skill]);
  const hours = xpNeeded / perHour;
  const entries = Object.entries(xpPerHour) as [GoalSkill, number][];
  return {
    xpNeeded,
    hours,
    kills: killsPerHour * hours,
    skills: entries.map(([name, xp]) => {
      const from = startXp[name];
      const gained = Math.max(0, Math.min(MAX_XP - from, xp * hours));
      return {
        skill: name,
        gained,
        from: getLevel(from),
        // Rounded, so that the goal is not missed by a fraction
        to: getLevel(Math.round(from + gained)),
      };
    }),
  };
}

export const TARGET_LEVELS = [
  ...Array.from({ length: MAX_LEVEL - 1 }, (_, index) => ({
    value: index + 2,
    label: String(index + 2),
  })),
  { value: TRUE_MASTER_LEVEL, label: "True Master (500M XP)" },
];
