export type AttackStyle =
  | "stab"
  | "slash"
  | "pound"
  | "crush"
  | "archery"
  | "magic"
  | "dragonfire";

/** Names from player profiles. */
export type GearSlot =
  | "ammunition"
  | "head"
  | "cape"
  | "rightHand"
  | "body"
  | "leftHand"
  | "gloves"
  | "legs"
  | "belt"
  | "boots"
  | "pet"
  | "earrings"
  | "amulet"
  | "jewellery"
  | "bracelet";

/** Item ids by slot. */
export type Loadout = Partial<Record<GearSlot, number>>;

/** An item from utils/gamedata/combat-gear.json; its stats are in items.json. */
export interface CombatGear {
  id: number;
  slot: GearSlot;
  style?: AttackStyle;
  /** Time between attacks in ms. */
  interval?: number;
  twoHanded?: boolean;
  /** Tier of the enchantment scrolls it takes: 1 common to 3 exceptional. */
  scroll?: number;
  /** % of offensive stats against enemies weak to the weapon's style. */
  weaknessBonus?: number;
  /** % of offensive stats against quest enemies. */
  questBonus?: number;
  /** % of offensive stats against the listed enemy ids. */
  enemyBonus?: [number, number[]];
}

export interface EnemyAttack {
  /** Melee without a style when absent. */
  style?: AttackStyle;
  /** Level and bonus behind the hit chance. */
  accuracy: [number, number];
  /** Level and bonus behind the damage. */
  strength: [number, number];
}

/** An enemy from utils/gamedata/enemies.json. */
export interface Enemy {
  id: number;
  key: string;
  name: string;
  area: string;
  exterminatingLevel?: number;
  /** Given out as an exterminating assignment. */
  assignable?: boolean;
  boss?: boolean;
  /** Item used up by every fight. */
  keyItem?: number;
  health: number;
  weakness?: AttackStyle;
  interval: number;
  /** ms until the next one appears, when it is not the usual time. */
  respawn?: number;
  attack: EnemyAttack;
  /** Used instead of the main attack with this chance in %. */
  secondAttack?: EnemyAttack & { chance: number };
  defenceLevel: number;
  /** Bonuses against melee, archery and magic. */
  defence: [number, number, number];
  /** Item id, average amount and chance in %. */
  loot: [number, number, number][];
}

export type CombatSkill =
  | "attack"
  | "strength"
  | "defence"
  | "archery"
  | "magic"
  | "health"
  | "exterminating"
  | "agility";

export type EnchantableSkill = Exclude<CombatSkill, "health" | "agility">;

/** What the enemy is fought for. */
export type CombatGoal = "none" | "assignment" | "quest" | "clanQuest";

export interface CombatUpgrades {
  monsterHunter: boolean;
  bountyHunter: boolean;
  powerOfTheMoon: boolean;
  principlesOfCombat: boolean;
  bloodmoonExterminator: boolean;
  getUp: boolean;
  bullseye: boolean;
  /** Clan upgrade tier, 0 to 20. */
  royalExtermination: number;
}

export interface CombatPotions {
  swiftness: boolean;
  resurrection: boolean;
  greatSight: boolean;
  darkMagic: boolean;
  purePower: boolean;
  ancientKnowledge: boolean;
}

export interface CombatSetup {
  levels: Record<CombatSkill, number>;
  loadout: Loadout;
  /** Total boost of all worn jewellery in %, before potions. */
  enchantments: Partial<Record<EnchantableSkill, number>>;
  upgrades: CombatUpgrades;
  potions: CombatPotions;
  goal: CombatGoal;
  dailyBoost: boolean;
}
