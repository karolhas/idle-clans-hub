import bossesData from "./bosses.json";
import clanBossesData from "./clan_bosses.json";
import raidsData from "./raids.json";

export interface Drop {
  item: string;
  quantity: string;
  chance: string;
}

export interface Requirements {
  normal: Record<string, number>;
  ironman: Record<string, number>;
}

export type CombatStyle = "melee" | "archery" | "magic";

export interface BossData {
  name: string;
  displayName: string;
  health: number;
  keyRequired?: string;
  attackInterval: number;
  attackStyle: string;
  weakness: string;
  maxHit: number | string;
  combatLevels: Record<string, number>;
  bonuses: Record<`${CombatStyle}${"Strength" | "Accuracy" | "Defence"}`, number>;
  requirements?: Requirements;
  drops: Drop[];
}

export interface RaidData {
  name: string;
  displayName: string;
  description: string;
  skills: { recommended: Record<string, number> };
  /** Guardians of the Citadel */
  mechanics?: {
    waves?: string;
    citadelHealth?: string;
    resourceManagement?: boolean;
    defenseUpgrades?: boolean;
    enemyTypes?: string[];
  };
  /** Bloodmoon Massacre */
  survivalMechanics?: {
    waves: string;
    survivalTime: string;
    bloodMoonEffects: string[];
  };
  waveStructure?: {
    waveRange: string;
    enemyTypes: string[];
    difficulty: string;
  }[];
  requirements: Requirements;
  drops: Drop[];
}

const BOSSES = [
  ...bossesData.bosses,
  ...clanBossesData.clanBosses,
] as BossData[];
// Each raid has different fields, which TypeScript can't match on its own
const RAIDS = raidsData.raids as unknown as RaidData[];

/** "Guardians Of The Citadel" is saved as "guardians_of_the_citadel". */
const findByName = <T extends { name: string }>(list: T[], name: string) =>
  list.find((entry) => entry.name === name.toLowerCase().replace(/\s+/g, "_"));

export const getBoss = (name: string) => findByName(BOSSES, name);

export const getRaid = (name: string) => findByName(RAIDS, name);
