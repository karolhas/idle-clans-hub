import type {
  CalculatorState,
  SkillItem,
  SkillType,
} from "@/types/calculator.types";
import type {
  LatestPriceEntry,
  MarketSummaryResponse,
} from "@/types/market.types";
import type { PetTask } from "@/types/pet.types";
import type { Player } from "@/types/player.types";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_OUTFIT_PIECES } from "@/utils/gamedata/calculator-constants";
import { getAllItems, getItem } from "@/utils/gamedata/items";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";
import { calculateResults, type CalculationResult } from "./calculate";
import { getPetTasks } from "./petCalculator";
import {
  ALL_SKILLS,
  applyPlayer,
  INITIAL_CALCULATOR_STATE,
} from "./playerState";

// The seller pays it: /api/Configuration/market-settings
const MARKET_TAX = 0.01;
const HOURS_PER_DAY = 24;
// Smaller parts of the income or costs do not decide if a method works
const IMPORTANT_SHARE = 0.1;
const CAPE_LEVELS = [90, 100, 110, 120];
const PET_SLOWDOWN = 4;

const GOLD_ID = getAllItems().find(({ key }) => key === "gold")?.id;
const COAL_ID = getAllItems().find(({ key }) => key === "coal_ore")?.id;

export type PriceMode = "market" | "ironman";

export interface MoneyMakerSetup {
  /** Without a player nothing is locked and no boosts count. */
  player?: Player;
  mode: PriceMode;
  prices: LatestPriceEntry[];
  /** Without it demand is unknown. */
  summary?: MarketSummaryResponse;
  /** Wear the cape that each skill's level allows. */
  capes: boolean;
  /** Wear all outfit pieces. */
  outfits: boolean;
}

export interface MoneyMakerItem {
  id: number;
  name: string;
  perHour: number;
  price: number;
  goldPerHour: number;
  source: "market" | "game" | "gold" | "unknown";
}

export interface MoneyMaker {
  id: string;
  skill: SkillType;
  name: string;
  level: number;
  unlocked: boolean;
  goldPerHour: number;
  xpPerHour: number;
  secondsPerAction: number;
  /** Plundering only, in %. */
  successChance: number | null;
  income: MoneyMakerItem[];
  costs: MoneyMakerItem[];
  /** The item whose trades run out first; null when nothing needs the market. */
  demand: { name: string; tradedPerDay: number; neededPerDay: number } | null;
  /** A full day needs more trades than the market has, or a price is missing. */
  hardToTrade: boolean;
  /** Uses items, not only gold, which ironmen have to gather first. */
  needsMaterials: boolean;
}

interface Method {
  skill: SkillType;
  item: SkillItem;
  task: PetTask;
}

/**
 * The calculator's items know times and boosts, the pet tasks know item ids of
 * loot and materials. Several tasks can share level, XP and time.
 */
export function findTask(skill: SkillType, item: SkillItem) {
  const sameNumbers = getPetTasks(skill).filter(
    ({ level, xp, seconds }) =>
      level === item.level &&
      Math.abs(xp - item.exp) < 0.6 &&
      Math.abs(seconds / PET_SLOWDOWN - item.seconds) < 0.6
  );
  return sameNumbers.length > 1
    ? sameNumbers.find(({ name }) => name.includes(item.name))
    : sameNumbers[0];
}

/** Scrolls and gems have no timer, so they have no gold per hour. */
export const isTimed = (item: SkillItem) =>
  item.seconds > 0 && item.category !== "Refinement";

const METHODS: Method[] = ALL_SKILLS.flatMap((skill) =>
  SKILL_ITEMS_MAP[skill].filter(isTimed).flatMap((item) => {
    const task = findTask(skill, item);
    // Nothing to sell, for example most agility courses
    return task && task.loot.length > 0 ? [{ skill, item, task }] : [];
  })
);

function createState({ player, capes, outfits }: MoneyMakerSetup): CalculatorState {
  const state = player
    ? applyPlayer(INITIAL_CALCULATOR_STATE, player)
    : INITIAL_CALCULATOR_STATE;
  const skillBoosts = { ...state.skillBoosts };
  ALL_SKILLS.forEach((skill) => {
    const level = getLevel(state.playerSkillExperiences[skill] ?? 0);
    const capeTier = CAPE_LEVELS.filter((required) => level >= required).length;
    skillBoosts[skill] = {
      ...skillBoosts[skill],
      ...(capes && capeTier > 0 && { skillCape: `t${capeTier}` }),
      ...(outfits && { outfitPieces: MAX_OUTFIT_PIECES[skill] ?? 0 }),
    };
  });
  return { ...state, skillBoosts };
}

type Quote = Pick<MoneyMakerItem, "price" | "source">;

function createQuotes({ mode, prices }: MoneyMakerSetup) {
  const pricesById = new Map(
    mode === "market" ? prices.map((entry) => [entry.itemId, entry]) : []
  );
  const gamePrice = (id: number) => {
    const item = getItem(id);
    return item && !item.notSellable ? item.value : 0;
  };

  return {
    /** The better of the player market after tax and the game shop. */
    sell(id: number, vendorBoost: number): Quote {
      if (id === GOLD_ID) return { price: 1, source: "gold" };
      const game = gamePrice(id) * (1 + vendorBoost / 100);
      const entry = getItem(id)?.untradeable ? undefined : pricesById.get(id);
      const market =
        (entry?.dailyAveragePrice || entry?.highestBuyPrice || 0) *
        (1 - MARKET_TAX);
      if (market > game) return { price: market, source: "market" };
      return { price: game, source: game > 0 ? "game" : "unknown" };
    },
    /** Ironmen can't buy, so materials cost what the game would pay for them. */
    buy(id: number): Quote {
      if (id === GOLD_ID) return { price: 1, source: "gold" };
      const entry = pricesById.get(id);
      const market = entry?.dailyAveragePrice || entry?.lowestSellPrice || 0;
      if (market > 0) return { price: market, source: "market" };
      const game = gamePrice(id);
      const isKnown = mode === "ironman" && game > 0;
      return { price: game, source: isKnown ? "game" : "unknown" };
    },
  };
}

type Quotes = ReturnType<typeof createQuotes>;

/** Upgrades save ores, bars, seeds, flax and ingredients, but not the rest. */
function canBeSaved({ skill, item }: Method, id: number): boolean {
  const name = getItem(id)?.name ?? "";
  if (skill === "smithing")
    return item.category === "Bars" ? id !== COAL_ID : name.endsWith(" Bar");
  if (skill === "crafting") return name.endsWith(" Flax");
  return true;
}

const cookedVersion = new Map(
  getPetTasks("cooking")
    .filter(({ costs }) => costs.length === 1)
    .map(({ costs, loot }) => [costs[0][0], loot[0][0]])
);

function getIncome(
  { skill, task }: Method,
  result: CalculationResult,
  quotes: Quotes
): MoneyMakerItem[] {
  const amounts = task.loot.flatMap(([id, amount, chance]) => {
    const perHour =
      amount * (chance / 100) * result.lootMultiplier * result.actionsPerHour;
    const cookedId = skill === "fishing" ? cookedVersion.get(id) : undefined;
    if (!cookedId || result.cookChance === 0) return [{ id, perHour }];
    return [
      { id, perHour: perHour * (1 - result.cookChance) },
      { id: cookedId, perHour: perHour * result.cookChance },
    ].filter((entry) => entry.perHour > 0);
  });
  return amounts
    .map(({ id, perHour }) =>
      toItem(id, perHour, quotes.sell(id, result.goldBoost))
    )
    .sort((a, b) => b.goldPerHour - a.goldPerHour);
}

function getCosts(
  method: Method,
  result: CalculationResult,
  quotes: Quotes
): MoneyMakerItem[] {
  const costs = method.task.costs.map(([id, amount]) => {
    const share = canBeSaved(method, id) ? result.materialMultiplier : 1;
    return toItem(id, amount * share * result.actionsPerHour, quotes.buy(id));
  });
  // Pets make planks for free, players pay gold
  if (
    method.skill === "carpentry" &&
    GOLD_ID !== undefined &&
    result.goldCostPerAction > 0
  ) {
    const perHour = result.goldCostPerAction * result.actionsPerHour;
    costs.push(toItem(GOLD_ID, perHour, quotes.buy(GOLD_ID)));
  }
  return costs
    .filter(({ perHour }) => perHour > 0)
    .sort((a, b) => b.goldPerHour - a.goldPerHour);
}

const toItem = (id: number, perHour: number, quote: Quote): MoneyMakerItem => ({
  id,
  name: getItem(id)?.name ?? `Item ${id}`,
  perHour,
  ...quote,
  goldPerHour: quote.price * perHour,
});

const sumGold = (items: MoneyMakerItem[]) =>
  items.reduce((sum, { goldPerHour }) => sum + goldPerHour, 0);

function getDemand(
  income: MoneyMakerItem[],
  costs: MoneyMakerItem[],
  summary: MarketSummaryResponse | undefined
): MoneyMaker["demand"] {
  if (!summary) return null;
  const important = [income, costs].flatMap((items) => {
    const total = sumGold(items);
    return items.filter(
      ({ source, goldPerHour }) =>
        source === "market" && goldPerHour >= total * IMPORTANT_SHARE
    );
  });
  const demands = important.map(({ id, name, perHour }) => ({
    name,
    tradedPerDay: summary[id]?.tradeVolume ?? 0,
    neededPerDay: perHour * HOURS_PER_DAY,
  }));
  const coverage = (demand: (typeof demands)[number]) =>
    demand.tradedPerDay / demand.neededPerDay;
  return demands.sort((a, b) => coverage(a) - coverage(b))[0] ?? null;
}

/** Gold and XP per hour of every timed task that gives something to sell. */
export function getMoneyMakers(setup: MoneyMakerSetup): MoneyMaker[] {
  const state = createState(setup);
  const quotes = createQuotes(setup);

  return METHODS.flatMap((method) => {
    const { skill, item, task } = method;
    const result = calculateResults({
      ...state,
      currentSkill: skill,
      selectedItem: item.name,
    });
    if (!result) return [];

    const income = getIncome(method, result, quotes);
    const costs = getCosts(method, result, quotes);
    const demand = getDemand(income, costs, setup.summary);
    const level = getLevel(state.playerSkillExperiences[skill] ?? 0);

    return [
      {
        id: `${skill}:${task.key}`,
        skill,
        name: task.name,
        level: item.level,
        unlocked: !setup.player || level >= item.level,
        goldPerHour: sumGold(income) - sumGold(costs),
        xpPerHour: result.xpPerHour,
        secondsPerAction: result.secondsPerAction,
        successChance: result.successChance,
        income,
        costs,
        demand,
        hardToTrade:
          costs.some(({ source }) => source === "unknown") ||
          (demand !== null && demand.tradedPerDay < demand.neededPerDay),
        needsMaterials: costs.some(({ id }) => id !== GOLD_ID),
      },
    ];
  });
}

/** Keeps the first method of every skill. */
export function keepBestPerSkill(sorted: MoneyMaker[]): MoneyMaker[] {
  const seen = new Set<SkillType>();
  return sorted.filter(({ skill }) => {
    if (seen.has(skill)) return false;
    seen.add(skill);
    return true;
  });
}

/** False for tasks that sound good but are hard to live from. */
export const isWorthDoing = (
  { hardToTrade, needsMaterials }: MoneyMaker,
  usesMarket: boolean
): boolean => (usesMarket ? !hardToTrade : !needsMaterials);

/** What the player can do now and live from, the most gold first. */
export const getBestMoneyMakers = (
  setup: Pick<MoneyMakerSetup, "player" | "mode" | "prices" | "summary">
): MoneyMaker[] =>
  getMoneyMakers({ ...setup, capes: false, outfits: false })
    .filter(
      (task) =>
        task.unlocked &&
        task.goldPerHour > 0 &&
        isWorthDoing(task, setup.mode === "market")
    )
    .sort((a, b) => b.goldPerHour - a.goldPerHour);
