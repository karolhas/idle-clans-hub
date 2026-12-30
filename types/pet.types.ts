import type { SkillType } from "./calculator.types";

/** A task from utils/gamedata/pet-tasks.json, before pet upgrades. */
export interface PetTask {
  skill: SkillType;
  /** Internal name, unique within the skill. */
  key: string;
  name: string;
  level: number;
  seconds: number;
  xp: number;
  /** Item id and amount used per task. */
  costs: [number, number][];
  /** Item id, average amount and chance in %. */
  loot: [number, number, number][];
  /** Plundering: success chance in % before pet levels count. */
  baseSuccess?: number;
  successSkills?: Partial<Record<SkillType | "magic", number>>;
}

export interface PetUpgrades {
  /** Occult Pet Collar: 10% speed. */
  collar: boolean;
  /** How to Train Your Demon Pet: 10% speed. */
  demonPet: boolean;
  /** Who's a Good Boy?: 10% double loot from tasks without item costs. */
  goodBoy: boolean;
  /** Here, Fishie, Fishie!: 20% double raw fish. */
  fishie: boolean;
  /** They're Not Rocks, They're Minerals!: 20% double ores. */
  minerals: boolean;
}

export type PetGoal =
  | { type: "level"; level: number }
  | { type: "xp"; xp: number }
  | { type: "tasks"; count: number };

export type PriceSource = "game" | "market";
