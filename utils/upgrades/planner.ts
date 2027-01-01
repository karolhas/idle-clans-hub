import type { LatestPriceEntry } from "@/types/market.types";
import type { Player } from "@/types/player.types";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { getItem } from "@/utils/gamedata/items";
import data from "@/utils/gamedata/upgrades.json";

interface UpgradeData {
  key: string;
  costs: number[];
  values?: number[];
  items?: number[];
  noIronman?: boolean;
  skills?: { skill: string; levels: number[] }[];
}

/** What each tier gives; # is the number of the tier. */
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
  questingTactics: "Better questing",
};

export interface PlannedItem {
  id: number;
  name: string;
  /** null: cannot be bought from players. */
  price: number | null;
  isUntradeable: boolean;
}

export interface UpgradePlan {
  key: string;
  owned: number;
  max: number;
  effect: string;
  valueNow?: number;
  valueNext?: number;
  nextCost: number;
  maxCost: number;
  spent: number;
  items: PlannedItem[];
  missingLevels: string[];
}

const sum = (list: number[]) => list.reduce((total, value) => total + value, 0);

export const getUpgradePlans = (
  player: Player,
  prices: LatestPriceEntry[] = []
): UpgradePlan[] => {
  const isIronman = player.gameMode !== "default";
  const owned = player.upgrades as Record<string, number | undefined>;
  return (data as UpgradeData[])
    .filter(({ noIronman }) => !(isIronman && noIronman))
    .map(({ key, costs, values, items = [], skills = [] }) => {
      const tier = Math.min(owned[key] ?? 0, costs.length);
      const planned = items.map((id) => {
        const item = getItem(id);
        const price = prices.find(({ itemId }) => itemId === id);
        return {
          id,
          name: id === 899 ? "Sobek's Talisman" : (item?.name ?? ""),
          isUntradeable: Boolean(item?.untradeable),
          price: isIronman ? null : (price?.dailyAveragePrice || price?.lowestSellPrice || null),
        };
      });
      return {
        key,
        owned: tier,
        max: costs.length,
        effect: EFFECTS[key].replace("#", String(values?.[tier] ?? values?.at(-1) ?? "")),
        valueNow: tier > 0 ? values?.[tier - 1] : undefined,
        valueNext: values?.[tier],
        nextCost: costs[tier] ?? 0,
        maxCost: sum(costs.slice(tier)),
        spent: sum(costs.slice(0, tier)),
        items: planned,
        missingLevels: skills
          .filter(
            ({ skill, levels }) =>
              getLevel(
                (player.skillExperiences as unknown as Record<string, number>)[skill] ?? 0
              ) < (levels[tier] ?? 0)
          )
          .map(({ skill, levels }) => `${skill} ${levels[tier]}`),
      };
    });
};
