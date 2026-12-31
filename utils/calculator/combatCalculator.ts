import type {
  AttackStyle,
  CombatGear,
  CombatSetup,
  CombatSkill,
  EnchantableSkill,
  Enemy,
  EnemyAttack,
  GearSlot,
  Loadout,
} from "@/types/combat.types";
import type { Player } from "@/types/player.types";
import { getClanUpgrades } from "@/utils/clan/clanUpgrades";
import { DAILY_BOOST_PERCENT } from "@/utils/calculator/dailyBoost";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import combatGearData from "@/utils/gamedata/combat-gear.json";
import enemiesData from "@/utils/gamedata/enemies.json";
import { getAllItems, getItem } from "@/utils/gamedata/items";
import { sumItemStats, type ItemStats } from "@/utils/itemStats";

// How fights work: https://idleclans.wiki/w/Combat and the game's settings
const UNARMED_INTERVAL = 3600;
const RESPAWN_TIME = 2550;
const COMBAT_XP_PER_DAMAGE = 4;
const HEALTH_XP_PER_DAMAGE = 1;
const EXTERMINATING_XP_PER_HEALTH = 0.5;
const WEAKNESS_PERCENT = 20;
const DODGE_PER_AGILITY_LEVEL = 0.18;
/** Share of the health at which players eat by default. */
const EATING_THRESHOLD = 0.75;

const PRINCIPLES_MIN_HIT_SHARE = 0.05;
const MONSTER_HUNTER_PERCENT = 20;
const BOUNTY_HUNTER_PERCENT = 10;
const BLOODMOON_EXTERMINATOR_PERCENT = 10;
const BLOODMOON_HELMET_PERCENT = 6;
const PARRYING_DAGGER_PERCENT = 5;
const BULLSEYE_PERCENT = 20;
const GET_UP_PERCENT = 50;

const SWIFTNESS_PERCENT = 10;
const RESURRECTION_PERCENT = 40;
const PURE_POWER_PERCENT = 20;
const GREAT_SIGHT_PERCENT = 10;
const DARK_MAGIC_PERCENT = 105;
const DARK_MAGIC_CHANCE = 0.25;
const ANCIENT_KNOWLEDGE_MULTIPLIER = 1.5;

const CAPE_PERCENT_PER_TIER = 5;
const EXTERMINATING_CAPE_PERCENT_PER_TIER = 6;
/** Boost of one enchanted piece of jewellery by scroll tier. */
const SCROLL_PERCENT = [0, 1.5, 3, 5];

const HOUR_MS = 3_600_000;

export const ENEMIES = enemiesData as unknown as Enemy[];
export const COMBAT_GEAR = combatGearData as unknown as CombatGear[];
export const COMBAT_SKILLS: CombatSkill[] = [
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "health",
  "exterminating",
  "agility",
];
const ENCHANTABLE_SKILLS: EnchantableSkill[] = [
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "exterminating",
];

const gearById = new Map(COMBAT_GEAR.map((gear) => [gear.id, gear]));
const itemIdsByKey = new Map(getAllItems().map(({ key, id }) => [key, id]));
const BLOODMOON_HELMET_ID = itemIdsByKey.get("bloodmoon_helmet");
const PARRYING_DAGGER_ID = itemIdsByKey.get("exterminators_parrying_dagger");

type DamageType = "melee" | "archery" | "magic";

const getDamageType = (style: AttackStyle | undefined): DamageType =>
  style === "archery" || style === "magic" ? style : "melee";

/** Undefined for items that do nothing in a fight, such as skilling gear. */
export const getGear = (id: number | undefined) =>
  id === undefined ? undefined : gearById.get(id);

const addPercent = (value: number, percent: number) =>
  value + (value * percent) / 100;

/** The game rounds boosted levels and strength to whole numbers. */
const addPercentRounded = (value: number, percent: number) =>
  Math.round(value * (1 + Math.fround(percent / 100)));

// Reading the profile

const ENCHANTED_SUFFIX = "_enchanted";

/** Everything a player wears, also skilling items that do nothing in a fight. */
export function getLoadoutFromPlayer(player: Player | undefined): Loadout {
  return Object.fromEntries(
    Object.entries(player?.equipment ?? {}).flatMap(([slot, id]) => {
      const item = getItem(id);
      // Empty slots are -1, or 0, which is also the id of a log
      if (!item?.id) return [];
      // Enchantments come separately, so the plain version is enough
      const plainKey = item.key.replace(ENCHANTED_SUFFIX, "");
      return [[slot, itemIdsByKey.get(plainKey) ?? item.id]];
    })
  );
}

export const getLevelsFromPlayer = (
  player: Player | undefined
): Record<CombatSkill, number> =>
  Object.fromEntries(
    COMBAT_SKILLS.map((skill) => [
      skill,
      getLevel(player?.skillExperiences?.[skill] ?? 0),
    ])
  ) as Record<CombatSkill, number>;

export function getCombatUpgrades(
  player: Player | undefined,
  clan: {
    serializedUpgrades?: string;
    repeatableUpgradeCounts?: Record<string, number> | null;
  } | undefined
): CombatSetup["upgrades"] {
  const owned = (key: string) => (player?.upgrades?.[key] ?? 0) > 0;
  const clanTiers = new Map(
    getClanUpgrades(
      clan?.serializedUpgrades,
      clan?.repeatableUpgradeCounts
    ).map(({ image, tier }) => [image, tier])
  );
  const clanTier = (key: string) => clanTiers.get(key) ?? 0;
  return {
    monsterHunter: owned("monsterHunter"),
    bountyHunter: owned("upgrade_bounty_hunter"),
    powerOfTheMoon: owned("upgrade_bloodmoon_helmet_upgrade"),
    principlesOfCombat: owned("upgrade_principles_of_combat"),
    bloodmoonExterminator: owned("upgrade_bloodmoon_exterminator"),
    getUp: clanTier("get_up") > 0,
    bullseye: clanTier("bullseye") > 0,
    royalExtermination: clanTier("royal_extermination"),
  };
}

const JEWELLERY_SLOTS: GearSlot[] = ["earrings", "amulet", "jewellery", "bracelet"];

/** Boosts of the worn jewellery when every combat scroll was used on it. */
export function getFullEnchantments(
  loadout: Loadout
): CombatSetup["enchantments"] {
  const percent = JEWELLERY_SLOTS.reduce(
    (sum, slot) => sum + SCROLL_PERCENT[getGear(loadout[slot])?.scroll ?? 0],
    0
  );
  return Object.fromEntries(ENCHANTABLE_SKILLS.map((skill) => [skill, percent]));
}

// Boosts

interface PlayerStats {
  weapon: CombatGear | undefined;
  type: DamageType;
  stats: ItemStats;
}

const STAT_PREFIX = { melee: "", archery: "archery", magic: "magic" } as const;

function getStat(
  stats: ItemStats,
  type: DamageType,
  stat: "strength" | "accuracy" | "defence"
): number {
  const prefix = STAT_PREFIX[type];
  const name = prefix ? `${prefix}${stat[0].toUpperCase()}${stat.slice(1)}` : stat;
  return stats[name as keyof ItemStats];
}

const CAPE_KEY = /^(\w+)_cape_tier_(\d)$/;

/** Boosts of a mastery cape; the completionist cape has all of them. */
function getCapeBoost(
  setup: CombatSetup,
  type: DamageType,
  boosted: "damage" | "accuracy" | "defence"
): number {
  const match = getItem(setup.loadout.cape)?.key.match(CAPE_KEY);
  if (!match) return 0;
  const [, skill, tier] = match;
  const has = (name: string) => skill === name || skill === "completionist";
  const boost = Number(tier) * CAPE_PERCENT_PER_TIER;

  if (boosted === "defence") return has("defence") ? boost : 0;

  // The game calls the attack cape "rigour"
  const meleeCape = boosted === "damage" ? "strength" : "rigour";
  return (
    (has(type === "melee" ? meleeCape : type) ? boost : 0) +
    (setup.goal === "assignment" && has("exterminating")
      ? Number(tier) * EXTERMINATING_CAPE_PERCENT_PER_TIER
      : 0)
  );
}

function getEnchantmentBoost(setup: CombatSetup, skill: EnchantableSkill): number {
  return (
    (setup.enchantments[skill] ?? 0) *
    (setup.potions.ancientKnowledge ? ANCIENT_KNOWLEDGE_MULTIPLIER : 1)
  );
}

/** Enchantment and cape boosts to damage or accuracy, in %. */
function getOffensiveBoost(
  setup: CombatSetup,
  type: DamageType,
  boosted: "damage" | "accuracy"
): number {
  const meleeSkill = boosted === "damage" ? "strength" : "attack";
  return (
    getEnchantmentBoost(setup, type === "melee" ? meleeSkill : type) +
    (setup.goal === "assignment"
      ? getEnchantmentBoost(setup, "exterminating")
      : 0) +
    getCapeBoost(setup, type, boosted)
  );
}

/** Boost to the level of the offensive skill on an assignment, in %. */
function getAssignmentLevelBoost(setup: CombatSetup, enemy: Enemy): number {
  if (setup.goal !== "assignment") return 0;
  const { loadout, upgrades } = setup;
  const helmet = loadout.head === BLOODMOON_HELMET_ID ? BLOODMOON_HELMET_PERCENT : 0;
  return (
    helmet * (upgrades.powerOfTheMoon ? 2 : 1) +
    (loadout.leftHand === PARRYING_DAGGER_ID ? PARRYING_DAGGER_PERCENT : 0) +
    (enemy.exterminatingLevel ? upgrades.royalExtermination : 0)
  );
}

/** Boost to the bonuses of the gear against this enemy, in %. */
function getGearBoost(setup: CombatSetup, enemy: Enemy): number {
  const fromItems = Object.values(setup.loadout).reduce((sum, id) => {
    const gear = getGear(id);
    if (!gear) return sum;
    const weakTo = gear.style !== undefined && gear.style === enemy.weakness;
    const [enemyBonus, enemyIds] = gear.enemyBonus ?? [0, []];
    return (
      sum +
      (setup.goal === "quest" ? gear.questBonus ?? 0 : 0) +
      (weakTo && !enemy.boss ? gear.weaknessBonus ?? 0 : 0) +
      (enemyIds.includes(enemy.id) ? enemyBonus : 0)
    );
  }, 0);
  const bountyHunter =
    setup.goal === "assignment" && setup.upgrades.bountyHunter
      ? BOUNTY_HUNTER_PERCENT
      : 0;
  return fromItems + bountyHunter;
}

// One attack

const getAugmentedStat = (level: number, bonus: number) =>
  Math.floor(((Math.floor(level) + 8) * (Math.floor(bonus) + 64)) / 10);

const getBaseMaxHit = (level: number, bonus: number) =>
  Math.floor((13 + level + bonus / 8 + (level * bonus) / 64) / 10);

/**
 * The game rolls whole numbers for the attack and the block, then boosts them.
 * This counts the share of rolls in which the attack is higher.
 */
function getHitChance(
  accuracy: number,
  defence: number,
  accuracyBoost: number,
  defenceBoost: number
): number {
  const base =
    accuracy < defence
      ? (accuracy - 1) / (2 * defence)
      : 1 - (defence + 1) / (2 * accuracy);
  const attackRolls = Math.floor(base * 100);
  const blockRolls = Math.floor(101 - base * 100);
  if (attackRolls <= 0 || blockRolls <= 0) return 0;

  const attackMultiplier = 1 + accuracyBoost / 100;
  const blockMultiplier = 1 + defenceBoost / 100;
  let wins = 0;
  let beaten = 0;
  for (let attack = 0; attack < attackRolls; attack++) {
    // Higher attacks beat every block that a lower one beats
    while (
      beaten < blockRolls &&
      attack * attackMultiplier > beaten * blockMultiplier
    ) {
      beaten++;
    }
    wins += beaten;
  }
  return wins / (attackRolls * blockRolls);
}

function getMaxHit(
  setup: CombatSetup,
  enemy: Enemy,
  { weapon, type, stats }: PlayerStats,
  gearBoost: number
) {
  const { levels, potions, upgrades } = setup;
  const level = addPercentRounded(
    levels[type === "melee" ? "strength" : type],
    getAssignmentLevelBoost(setup, enemy)
  );
  let gearStrength = getStat(stats, type, "strength");
  if (type === "archery" && upgrades.bullseye) {
    gearStrength = addPercentRounded(gearStrength, BULLSEYE_PERCENT);
  }

  // The game adds boosts up as 32-bit numbers, which can change a max hit by 1
  const boosts = [
    weapon?.style !== undefined && weapon.style === enemy.weakness
      ? WEAKNESS_PERCENT
      : 0,
    getOffensiveBoost(setup, type, "damage"),
    setup.goal === "clanQuest" && upgrades.monsterHunter
      ? MONSTER_HUNTER_PERCENT
      : 0,
    type === "melee" && potions.purePower ? PURE_POWER_PERCENT : 0,
    type === "archery" && potions.greatSight ? GREAT_SIGHT_PERCENT : 0,
  ];
  const multiplier = boosts.reduce(
    (sum, percent) => Math.fround(sum + Math.fround(percent / 100)),
    1
  );
  const base = getBaseMaxHit(level, addPercent(gearStrength, gearBoost));
  const darkMagic =
    type === "magic" && potions.darkMagic ? DARK_MAGIC_PERCENT / 100 : 0;
  const withBoost = (extra: number) =>
    Math.floor(base * Math.fround(multiplier + Math.fround(extra)));
  return {
    average: withBoost(darkMagic * DARK_MAGIC_CHANCE),
    highest: withBoost(darkMagic),
  };
}

function getPlayerHitChance(
  setup: CombatSetup,
  enemy: Enemy,
  { weapon, type, stats }: PlayerStats,
  gearBoost: number
): number {
  const { levels, potions } = setup;
  const level = addPercentRounded(
    levels[type === "melee" ? "attack" : type],
    getAssignmentLevelBoost(setup, enemy)
  );
  const accuracy = getAugmentedStat(
    level,
    addPercent(getStat(stats, type, "accuracy"), gearBoost)
  );

  const defenceBonus = enemy.defence[["melee", "archery", "magic"].indexOf(type)];
  let defence = getAugmentedStat(enemy.defenceLevel, defenceBonus);
  if (weapon?.style !== undefined && weapon.style === enemy.weakness) {
    defence = Math.floor(addPercent(defence, -WEAKNESS_PERCENT));
  }

  const potionBoost =
    (type === "melee" && weapon?.style && potions.purePower ? PURE_POWER_PERCENT : 0) +
    (type === "archery" && potions.greatSight ? GREAT_SIGHT_PERCENT : 0);
  return getHitChance(
    accuracy,
    defence,
    getOffensiveBoost(setup, type, "accuracy") + potionBoost,
    0
  );
}

/** Chance and damage of one enemy attack, with the player's dodge included. */
function getEnemyHit(setup: CombatSetup, { type, stats }: PlayerStats, attack: EnemyAttack) {
  const hitChance = getHitChance(
    getAugmentedStat(...attack.accuracy),
    getAugmentedStat(
      setup.levels.defence,
      getStat(stats, getDamageType(attack.style), "defence")
    ),
    0,
    getEnchantmentBoost(setup, "defence") + getCapeBoost(setup, type, "defence")
  );
  // The game compares a whole roll from 0 to 100 with the dodge chance
  const dodgeRolls = Math.floor(setup.levels.agility * DODGE_PER_AGILITY_LEVEL) + 1;
  return {
    chance: hitChance * (1 - dodgeRolls / 101),
    maxHit: getBaseMaxHit(...attack.strength),
  };
}

// The whole fight

/** Average attacks until the enemy is dead. */
function getAttacksToKill(
  health: number,
  minHit: number,
  maxHit: number,
  hitChance: number
): number {
  const hits = maxHit - minHit + 1;
  // totals[n] is the sum of the attacks needed for 0 to n - 1 health left
  const totals = [0, 0];
  for (let left = 1; left <= health; left++) {
    const highest = Math.max(0, left - minHit + 1);
    const lowest = Math.max(0, left - maxHit);
    const afterHit = (totals[highest] - totals[Math.min(lowest, highest)]) / hits;
    totals.push(totals[left] + 1 / hitChance + afterHit);
  }
  return totals[health + 1] - totals[health];
}

/** Steps after which a long fight is estimated from its average length. */
const MAX_SIMULATED_STEPS = 300_000;
const ALIVE_CUTOFF = 1e-4;

/** Average number of attacks the enemy makes before it dies. */
function getEnemyAttacksPerKill(
  enemy: Enemy,
  attacksToKill: number,
  playerInterval: number,
  minHit: number,
  maxHit: number,
  hitChance: number
): number {
  const intervalRatio = enemy.interval / playerInterval;
  if (attacksToKill * enemy.health > MAX_SIMULATED_STEPS) {
    return attacksToKill / intervalRatio - 0.5;
  }

  // Chance of every amount of health left after each of the player's attacks.
  // The zeros above full health let the loop below look one hit further, and two
  // reused arrays keep it fast: it runs up to 300,000 times for every enemy
  let chances = new Float64Array(enemy.health + maxHit + 2);
  let next = new Float64Array(chances.length);
  chances[enemy.health] = 1;
  const chancePerHit = hitChance / (maxHit - minHit + 1);
  let playerAttacks = 0;
  let enemyAttacks = 0;

  for (let attack = 1; ; attack++) {
    for (; playerAttacks < Math.floor(attack * intervalRatio); playerAttacks++) {
      let inReach = 0;
      for (let left = enemy.health; left > 0; left--) {
        inReach += chances[left + minHit];
        inReach -= chances[left + maxHit + 1];
        next[left] = chances[left] * (1 - hitChance) + inReach * chancePerHit;
      }
      [chances, next] = [next, chances];
    }
    let alive = 0;
    for (let left = 1; left <= enemy.health; left++) alive += chances[left];
    if (alive < ALIVE_CUTOFF) return enemyAttacks;
    enemyAttacks += alive;
  }
}

function getRespawnTime(setup: CombatSetup, enemy: Enemy): number {
  let time = enemy.respawn ?? RESPAWN_TIME;
  if (setup.upgrades.getUp) time = addPercent(time, -GET_UP_PERCENT);
  if (setup.potions.resurrection) time = addPercent(time, -RESURRECTION_PERCENT);
  return Math.floor(time);
}

function getAttackInterval(setup: CombatSetup, weapon: CombatGear | undefined) {
  const base = weapon?.interval ?? UNARMED_INTERVAL;
  const boosted = setup.potions.swiftness
    ? Math.floor(addPercent(base, -SWIFTNESS_PERCENT))
    : base;
  return Math.ceil(boosted / 10) * 10;
}

export interface CombatResult {
  minHit: number;
  maxHit: number;
  /** 0 to 1. */
  hitChance: number;
  /** ms */
  attackInterval: number;
  killsPerHour: number;
  /** XP of the trained combat skill; health XP comes on top. */
  xpPerHour: number;
  healthXpPerHour: number;
  exterminatingXpPerHour: number;
  /** Value of the loot minus the keys. */
  goldPerHour: number;
  lootPerHour: { id: number; amount: number; value: number }[];
  enemyMaxHit: number;
  enemyHitChance: number;
  damageTakenPerHour: number;
  /** One hit can kill a player who eats at the default 75% health. */
  deadly: boolean;
}

export function getCombatResult(
  setup: CombatSetup,
  enemy: Enemy,
  getPrice: (itemId: number) => number
): CombatResult {
  const weapon = getGear(setup.loadout.rightHand);
  const player: PlayerStats = {
    weapon,
    type: getDamageType(weapon?.style),
    stats: sumItemStats(Object.values(setup.loadout)),
  };
  const gearBoost = getGearBoost(setup, enemy);
  const { average: averageMaxHit, highest } = getMaxHit(
    setup,
    enemy,
    player,
    gearBoost
  );
  const toMinHit = (maxHit: number) =>
    setup.upgrades.principlesOfCombat
      ? Math.ceil(Math.fround(maxHit * PRINCIPLES_MIN_HIT_SHARE))
      : 1;
  const minHit = toMinHit(averageMaxHit);
  const hitChance = getPlayerHitChance(setup, enemy, player, gearBoost);
  const attackInterval = getAttackInterval(setup, weapon);

  const canHit = hitChance > 0;
  const attacksToKill = canHit
    ? getAttacksToKill(enemy.health, minHit, averageMaxHit, hitChance)
    : Infinity;
  const killsPerHour =
    HOUR_MS / (attacksToKill * attackInterval + getRespawnTime(setup, enemy));

  // XP per damage does not count the damage above the health left
  const damagePerHour = killsPerHour * enemy.health;
  const xpBoost = setup.dailyBoost ? DAILY_BOOST_PERCENT : 0;
  const onAssignment = setup.goal === "assignment" && enemy.assignable;

  const loot = enemy.loot.map(([id, amount, chance]) => {
    const perHour = amount * (chance / 100) * killsPerHour;
    return { id, amount: perHour, value: perHour * getPrice(id) };
  });
  const keyCost =
    enemy.keyItem === undefined ? 0 : killsPerHour * getPrice(enemy.keyItem);

  const mainHit = getEnemyHit(setup, player, enemy.attack);
  const secondHit = enemy.secondAttack
    ? getEnemyHit(setup, player, enemy.secondAttack)
    : null;
  const secondShare = (enemy.secondAttack?.chance ?? 0) / 100;
  const averageDamage = ({ chance, maxHit }: { chance: number; maxHit: number }) =>
    (chance * (1 + maxHit)) / 2;
  const damagePerAttack =
    averageDamage(mainHit) * (1 - secondShare) +
    (secondHit ? averageDamage(secondHit) * secondShare : 0);
  const enemyMaxHit = Math.max(mainHit.maxHit, secondHit?.maxHit ?? 0);

  return {
    minHit,
    maxHit: highest,
    hitChance,
    attackInterval,
    killsPerHour,
    xpPerHour: addPercent(damagePerHour * COMBAT_XP_PER_DAMAGE, xpBoost),
    healthXpPerHour: addPercent(damagePerHour * HEALTH_XP_PER_DAMAGE, xpBoost),
    exterminatingXpPerHour: onAssignment
      ? addPercent(
          damagePerHour * EXTERMINATING_XP_PER_HEALTH,
          xpBoost +
            (setup.upgrades.bloodmoonExterminator
              ? BLOODMOON_EXTERMINATOR_PERCENT
              : 0)
        )
      : 0,
    goldPerHour: loot.reduce((sum, { value }) => sum + value, 0) - keyCost,
    lootPerHour: loot.sort((a, b) => b.value - a.value),
    enemyMaxHit,
    enemyHitChance: mainHit.chance,
    damageTakenPerHour: canHit
      ? killsPerHour *
        damagePerAttack *
        getEnemyAttacksPerKill(
          enemy,
          attacksToKill,
          attackInterval,
          minHit,
          averageMaxHit,
          hitChance
        )
      : (HOUR_MS / enemy.interval) * damagePerAttack,
    deadly: enemyMaxHit >= setup.levels.health * EATING_THRESHOLD,
  };
}
