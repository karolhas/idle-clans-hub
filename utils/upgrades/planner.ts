import type { LatestPriceEntry } from "@/types/market.types";
import type { Player } from "@/types/player.types";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { capitalize } from "@/utils/format";
import { getItem, type GameItem } from "@/utils/gamedata/items";
import upgradesData from "@/utils/gamedata/upgrades.json";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";

/** upgrades.json is generated: refresh it with `npm run update-game-data`. */
interface UpgradeData {
  key: string;
  /** Gold for each tier; 0 when only an item is needed. */
  costs: number[];
  /** The number in the effect of each tier. */
  values?: number[];
  /** One of each is used up for every tier. */
  items?: number[];
  skills?: [skill: string, levels: number[]][];
  noIronman?: boolean;
}

const UPGRADES = upgradesData as unknown as UpgradeData[];

/** What the next tier gives; # is its number from upgrades.json. */
const EFFECTS: Record<string, string> = {
  housing: "#% more skill XP",
  keepItSpacious: "One more inventory slot each",
  theLumberjack: "#% chance to double logs",
  theFisherman: "#% chance to double fish",
  autoEating: "Eats for you in combat",
  autoLooting: "Loot goes straight to the inventory",
  offlineProgress: "+# h of offline progress",
  farmingTrickery: "#% chance to save seeds",
  powerForager: "#% chance to double foraging",
  smeltingMagic: "#% chance to save ore",
  mostEfficientFisherman: "#% chance to cook fish as you catch it",
  plankBargain: "Carpentry costs #% less gold",
  "ammo-saver": "#% chance to save ammo",
  monsterHunter: "More damage to quest monsters",
  teamwork: "#% more XP in group combat",
  bossSlayer: "Fight bosses until the keys run out",
  toolbeltUpgrade: "Toolbelt tier #",
  lazyRaider: "Repeats raid preparation tasks",
  ancientWisdom: "Read many enchantment scrolls at once",
  masterCrafter: "Break gemstones for crafting XP",
  extraLoadouts: "One more task loadout each",
  "kronosWho?": "Right protection against Kronos",
  keepItBurning: "Cooks meat from combat",
  betterSkinner: "Double leather from combat",
  betterFisherman: "XP for the extra fish",
  betterLumberjack: "XP for the extra logs",
  arrowCrafter: "10% more arrows",
  delicateManufacturing: "20% less flax for fabric",
  responsibleDrinking: "Potions last 10% longer",
  lastNegotiation: "Potion of negotiation, always on",
  showUsTheMoney: "#% chance an ally gets Kronos loot",
  pickyEater: "Eats the food that fits the damage",
  prestigiousWoodworking: "#% more gold for planks",
  gettingInSync: "#% more XP from clan events",
  upgrade_bounty_hunter: "#% better stats on assignments",
  upgrade_bloodmoon_preparation: "8 items for Bloodmoon, not 4",
  upgrade_bloodmoon_exterminator: "#% more exterminating XP",
  upgrade_bloodmoon_fisherman: "#% chance to save Bloodmoon worms",
  upgrade_bloodmoon_helmet_upgrade: "Bloodmoon helmet bonus 12%, not 6%",
  upgrade_skilling_ticket_boost: "#% better chance of skilling tickets",
  upgrade_pet_here_fishy_fishy: "Pets: #% chance to double fish",
  upgrade_pet_theyre_not_rocks_theyre_minerals: "Pets: #% chance to double ore",
  upgrade_pet_whos_a_good_boy: "Pets: #% chance to double free items",
  upgrade_pet_how_to_train_your_demon_pet: "Pet tasks #% faster",
  upgrade_principles_of_combat: "Lowest hit is #% of your max hit",
  upgrade_loadouts_combat: "50 combat loadouts",
  theTaskmaster: "Queue of # tasks",
  questingTactics: "#% chance to double quest progress",
};

export type PlanStep = "next" | "max";
export type PickedUpgrades = Record<string, PlanStep>;

export interface NeededItem {
  item: GameItem;
  /** null when the player cannot buy it. */
  price: number | null;
}

export interface UpgradePlan {
  key: string;
  owned: number;
  max: number;
  effect: string;
  /** What the player has now, for effects in %. */
  now?: string;
  nextCost: number;
  /** Gold for all tiers that are left. */
  maxCost: number;
  spent: number;
  items: NeededItem[];
  /** Such as "Fishing 95", for the next tier. */
  missingLevels: string[];
}

const sum = (list: number[]) => list.reduce((total, value) => total + value, 0);

const getMissingLevels = (player: Player, { skills = [] }: UpgradeData, tier: number) => {
  const experiences = player.skillExperiences as unknown as Record<string, number>;
  return skills
    .filter(([skill, levels]) => getLevel(experiences?.[skill] ?? 0) < (levels[tier] ?? 0))
    .map(([skill, levels]) => `${capitalize(skill)} ${levels[tier]}`);
};

/** Every upgrade that the player has or can get, with what is left to pay. */
export const getUpgradePlans = (
  player: Player,
  prices: LatestPriceEntry[] = []
): UpgradePlan[] => {
  const canTrade = toLeaderboardMode(player.gameMode) === "default";
  const owned = (player.upgrades ?? {}) as Record<string, number | undefined>;

  const getPrice = (id: number) => {
    const entry = canTrade && prices.find(({ itemId }) => itemId === id);
    // Rare items can go a day without a trade
    return entry ? entry.dailyAveragePrice || entry.lowestSellPrice || null : null;
  };

  return UPGRADES.filter(({ noIronman }) => canTrade || !noIronman).map((upgrade) => {
    const { key, costs, values = [], items = [] } = upgrade;
    const tier = Math.min(owned[key] ?? 0, costs.length);
    const effect = EFFECTS[key] ?? "";
    return {
      key,
      owned: tier,
      max: costs.length,
      effect: effect.replace("#", String(values[tier] ?? values.at(-1) ?? "")),
      ...(effect.includes("#%") && tier > 0 && { now: `${values[tier - 1]}%` }),
      nextCost: costs[tier] ?? 0,
      maxCost: sum(costs.slice(tier)),
      spent: sum(costs.slice(0, tier)),
      items: items.flatMap((id) => {
        const item = getItem(id);
        return item ? [{ item, price: getPrice(id) }] : [];
      }),
      missingLevels: getMissingLevels(player, upgrade, tier),
    };
  });
};

export const isFinished = ({ owned, max }: UpgradePlan) => owned >= max;

/** False when an item has to be found, because nobody sells it. */
export const canBuy = ({ items }: UpgradePlan) =>
  items.every(({ price }) => price !== null);

/** Gold for the upgrade, with the items that have to be bought for it. */
export const getPlanCost = (plan: UpgradePlan, step: PlanStep): number => {
  const tiers = step === "max" ? plan.max - plan.owned : 1;
  const itemsCost = sum(plan.items.map(({ price }) => price ?? 0));
  return (step === "max" ? plan.maxCost : plan.nextCost) + itemsCost * tiers;
};

const byNextCost = (a: UpgradePlan, b: UpgradePlan) =>
  getPlanCost(a, "next") - getPlanCost(b, "next");

/** What is left, by how the player can get it, the cheapest first. */
export const groupUpgradePlans = (plans: UpgradePlan[]) => {
  const left = plans.filter((plan) => !isFinished(plan)).sort(byNextCost);
  return {
    gold: left.filter(({ items }) => items.length === 0),
    market: left.filter((plan) => plan.items.length > 0 && canBuy(plan)),
    find: left.filter((plan) => !canBuy(plan)),
    finished: plans.filter(isFinished),
  };
};

/** "All tiers" picked earlier is the next tier once only one is left. */
export const keepValidSteps = (
  picked: PickedUpgrades,
  plans: UpgradePlan[]
): PickedUpgrades =>
  Object.fromEntries(
    Object.entries(picked).map(([key, step]) => {
      const plan = plans.find((entry) => entry.key === key);
      return [key, plan && plan.max - plan.owned === 1 ? "next" : step];
    })
  );

/** "40 min", "14 h" or "3 days" of playing without a break. */
export const formatHours = (hours: number): string => {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} days`;
};
