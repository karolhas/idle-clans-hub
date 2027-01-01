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
import type { SavedLoadout } from "./loadouts";
import { getPetTasks } from "./petCalculator";
import {
  ALL_SKILLS,
  applyPlayer,
  INITIAL_CALCULATOR_STATE,
} from "./playerState";
import {
  getCapeForLevel,
  getOwnedGear,
  type OwnedGear,
} from "./skillLoadout";

// The seller pays it: /api/Configuration/market-settings
const MARKET_TAX = 0.01;
const HOURS_PER_DAY = 24;
// Smaller parts of the income or costs do not decide if a method works
const IMPORTANT_SHARE = 0.1;
const PET_SLOWDOWN = 4;

const GOLD_ID = getAllItems().find(({ key }) => key === "gold")?.id;
const COAL_ID = getAllItems().find(({ key }) => key === "coal_ore")?.id;

export type PriceMode = "market" | "ironman";

export interface MoneyMakerSetup {
  /** Without a player nothing is locked and no boosts count. */
  player?: Player;
  mode: PriceMode;
  prices: LatestPriceEntry[];
  /** Without it demand is unknown and one odd trade can change a price. */
  summary?: MarketSummaryResponse;
  /** The player's own ones; each task uses the best of them and the worn gear. */
  loadouts?: SavedLoadout[];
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
  /** In %. */
  speedBoost: number;
  /** Name of the loadout used; without it the worn gear counts. */
  loadout?: string;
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

const levelIn = (state: CalculatorState, skill: SkillType) =>
  getLevel(state.playerSkillExperiences[skill] ?? 0);

/** The player with each set of gear that they have for the skill. */
function createStates(
  state: CalculatorState,
  skill: SkillType,
  { player, loadouts = [], capes, outfits }: MoneyMakerSetup
): (Pick<OwnedGear, "loadout"> & { state: CalculatorState })[] {
  const level = levelIn(state, skill);
  const owned: OwnedGear[] = player
    ? getOwnedGear(player, loadouts, skill, level)
    : [{ boosts: {} }];
  return owned.map(({ loadout, boosts }) => ({
    loadout,
    state: {
      ...state,
      currentSkill: skill,
      skillBoosts: {
        ...state.skillBoosts,
        [skill]: {
          ...state.skillBoosts[skill],
          ...boosts,
          ...(capes && { skillCape: getCapeForLevel(level) }),
          ...(outfits && { outfitPieces: MAX_OUTFIT_PIECES[skill] ?? 0 }),
        },
      },
    },
  }));
}

type Quote = Pick<MoneyMakerItem, "price" | "source">;

function getMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length / 2;
  return sorted.length % 2
    ? sorted[Math.floor(middle)]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * The daily average, unless a few odd trades moved it away from the usual price
 * of the day. Then the one that is worse for the player counts. The offers on
 * the market now are the limits: nobody has to sell for less than the best buy
 * offer, or can sell for more than others ask.
 */
function getMarketPrice(
  side: "sell" | "buy",
  entry: LatestPriceEntry | undefined,
  dayPrices: number[] = []
): number {
  if (!entry) return 0;
  const { dailyAveragePrice, highestBuyPrice, lowestSellPrice } = entry;
  if (!dailyAveragePrice)
    return (side === "sell" ? highestBuyPrice : lowestSellPrice) || 0;
  const usual =
    dayPrices.length > 0 ? getMedian(dayPrices) : dailyAveragePrice;
  const careful =
    side === "sell"
      ? Math.min(usual, dailyAveragePrice)
      : Math.max(usual, dailyAveragePrice);
  return Math.max(
    highestBuyPrice || 0,
    Math.min(lowestSellPrice || Infinity, careful)
  );
}

function createQuotes({ mode, prices, summary }: MoneyMakerSetup) {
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
        getMarketPrice("sell", entry, summary?.[id]?.prices) * (1 - MARKET_TAX);
      if (market > game) return { price: market, source: "market" };
      return { price: game, source: game > 0 ? "game" : "unknown" };
    },
    /** Ironmen can't buy, so materials cost what the game would pay for them. */
    buy(id: number): Quote {
      if (id === GOLD_ID) return { price: 1, source: "gold" };
      const entry = pricesById.get(id);
      const market = getMarketPrice("buy", entry, summary?.[id]?.prices);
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

const plankVersion = new Map(
  getPetTasks("carpentry").map(({ costs, loot }) => [costs[0][0], loot[0][0]])
);

/** What the guardian's lamp and mallet add to the loot. */
function getGuardiansLoot({ task }: Method, { extras }: CalculationResult) {
  const ids: Record<string, number | undefined> = {
    Coal: COAL_ID,
    Planks: plankVersion.get(task.loot[0][0]),
  };
  return extras.flatMap(({ label, perHour }) => {
    const id = ids[label];
    return id !== undefined && perHour ? [{ id, perHour }] : [];
  });
}

function getIncome(
  method: Method,
  result: CalculationResult,
  quotes: Quotes
): MoneyMakerItem[] {
  const { skill, task } = method;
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
  return [...amounts, ...getGuardiansLoot(method, result)]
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
  const state = setup.player
    ? applyPlayer(INITIAL_CALCULATOR_STATE, setup.player)
    : INITIAL_CALCULATOR_STATE;
  const states = new Map(
    ALL_SKILLS.map((skill) => [skill, createStates(state, skill, setup)])
  );
  const quotes = createQuotes(setup);

  return METHODS.flatMap((method) => {
    const { skill, item, task } = method;
    const [best] = (states.get(skill) ?? [])
      .flatMap(({ loadout, state: geared }) => {
        const result = calculateResults({ ...geared, selectedItem: item.name });
        if (!result) return [];
        const income = getIncome(method, result, quotes);
        const costs = getCosts(method, result, quotes);
        const goldPerHour = sumGold(income) - sumGold(costs);
        return [{ loadout, result, income, costs, goldPerHour }];
      })
      // The worn gear is first and stays first when a loadout is not better
      .sort((a, b) =>
        a.goldPerHour > 0 || b.goldPerHour > 0
          ? b.goldPerHour - a.goldPerHour
          : // Slow gear would lose less gold, but nobody wears it for that
            b.result.xpPerHour - a.result.xpPerHour
      );
    if (!best) return [];

    const { loadout, result, income, costs, goldPerHour } = best;
    const demand = getDemand(income, costs, setup.summary);
    const level = levelIn(state, skill);

    return [
      {
        id: `${skill}:${task.key}`,
        skill,
        name: task.name,
        level: item.level,
        unlocked: !setup.player || level >= item.level,
        goldPerHour,
        xpPerHour: result.xpPerHour,
        secondsPerAction: result.secondsPerAction,
        speedBoost: result.speedBoost,
        loadout,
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
  setup: Omit<MoneyMakerSetup, "capes" | "outfits">
): MoneyMaker[] =>
  getMoneyMakers({ ...setup, capes: false, outfits: false })
    .filter(
      (task) =>
        task.unlocked &&
        task.goldPerHour > 0 &&
        isWorthDoing(task, setup.mode === "market")
    )
    .sort((a, b) => b.goldPerHour - a.goldPerHour);
