import type { SkillType } from "@/types/calculator.types";
import type { LatestPriceEntry } from "@/types/market.types";
import type { PetGoal, PetTask, PetUpgrades } from "@/types/pet.types";
import type { Player } from "@/types/player.types";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import { getAllItems, getItem } from "@/utils/gamedata/items";
import petTasksData from "@/utils/gamedata/pet-tasks.json";
import { getPlunderSuccessChance } from "./plundering";

// Boosts follow the pet pages on https://idleclans.wiki/w/Pets. Nothing else
// that speeds up the player works on pets.
const SPEED_PER_UPGRADE = 0.1;
const GOOD_BOY_CHANCE = 0.1;
const FISHIE_CHANCE = 0.2;
const MINERALS_CHANCE = 0.2;

const GOLD_ID = getAllItems().find(({ key }) => key === "gold")?.id;
const PET_TASKS = petTasksData as unknown as PetTask[];

export interface PetItemAmount {
  name: string;
  amount: number;
}

export interface PetTaskRates {
  secondsPerTask: number;
  xpPerHour: number;
  /** Value of the loot minus the value of the items used. */
  goldPerTask: number;
  goldPerHour: number;
  /** Plundering only, in %. */
  successChance: number | null;
}

export interface PetPlan {
  tasks: number;
  seconds: number;
  xp: number;
  gold: number;
  materials: PetItemAmount[];
  /** Average amounts. */
  loot: PetItemAmount[];
}

export interface PetSetup {
  upgrades: PetUpgrades;
  /** XP of all pets, used for the success chance of plunders. */
  petExperiences: Record<string, number>;
  getPrice: (itemId: number) => number;
}

export const getPetTasks = (skill: SkillType): PetTask[] =>
  PET_TASKS.filter((task) => task.skill === skill);

export const getUpgradesFromPlayer = (
  player: Player | undefined
): Omit<PetUpgrades, "collar"> => {
  const owned = (key: string) => (player?.upgrades?.[key] ?? 0) > 0;
  return {
    demonPet: owned("upgrade_pet_how_to_train_your_demon_pet"),
    goodBoy: owned("upgrade_pet_whos_a_good_boy"),
    fishie: owned("upgrade_pet_here_fishy_fishy"),
    minerals: owned("upgrade_pet_theyre_not_rocks_theyre_minerals"),
  };
};

/** What the game pays for an item, without clan and potion bonuses. */
export const getGamePrice = (itemId: number): number => {
  if (itemId === GOLD_ID) return 1;
  const item = getItem(itemId);
  return item && !item.notSellable ? item.value : 0;
};

/**
 * Daily averages from the market. Items not sold today use the highest buy
 * offer, because sell offers can ask for any price, or else the game's price.
 */
export const createMarketPrice = (prices: LatestPriceEntry[]) => {
  const pricesById = new Map(
    prices.map(({ itemId, dailyAveragePrice, highestBuyPrice }) => [
      itemId,
      dailyAveragePrice || highestBuyPrice,
    ])
  );
  return (itemId: number): number =>
    pricesById.get(itemId) || getGamePrice(itemId);
};

const getSuccessChance = (task: PetTask, petExperiences: Record<string, number>) =>
  task.baseSuccess === undefined
    ? null
    : getPlunderSuccessChance(task, petExperiences, false);

function getLootMultiplier(task: PetTask, upgrades: PetUpgrades): number {
  const usesItems = task.costs.some(([id]) => id !== GOLD_ID);
  return (
    1 +
    (upgrades.goodBoy && !usesItems ? GOOD_BOY_CHANCE : 0) +
    (upgrades.fishie && task.skill === "fishing" ? FISHIE_CHANCE : 0) +
    (upgrades.minerals && task.skill === "mining" ? MINERALS_CHANCE : 0)
  );
}

/** Average items used and received per task. */
function getItemsPerTask(task: PetTask, setup: PetSetup) {
  const success = (getSuccessChance(task, setup.petExperiences) ?? 100) / 100;
  const multiplier = getLootMultiplier(task, setup.upgrades) * success;
  return {
    // Failed plunders give nothing, but they keep the key too
    used: task.costs.map(([id, amount]) => ({ id, amount: amount * success })),
    received: task.loot.map(([id, amount, chance]) => ({
      id,
      amount: amount * (chance / 100) * multiplier,
    })),
  };
}

export function getPetTaskRates(task: PetTask, setup: PetSetup): PetTaskRates {
  const { collar, demonPet } = setup.upgrades;
  const speed = SPEED_PER_UPGRADE * (Number(collar) + Number(demonPet));
  const secondsPerTask = task.seconds * (1 - speed);
  const tasksPerHour = 3600 / secondsPerTask;

  const { used, received } = getItemsPerTask(task, setup);
  const valueOf = (items: { id: number; amount: number }[]) =>
    items.reduce((sum, { id, amount }) => sum + setup.getPrice(id) * amount, 0);
  const goldPerTask = valueOf(received) - valueOf(used);

  return {
    secondsPerTask,
    // Pets get XP for failed plunders too
    xpPerHour: task.xp * tasksPerHour,
    goldPerTask,
    goldPerHour: goldPerTask * tasksPerHour,
    successChance: getSuccessChance(task, setup.petExperiences),
  };
}

/** Tasks left until the goal; 0 when it is already reached. */
export function getTasksToGoal(
  task: PetTask,
  goal: PetGoal,
  currentXp: number
): number {
  if (goal.type === "tasks") return Math.max(0, Math.floor(goal.count));
  const targetXp = goal.type === "level" ? getXpForLevel(goal.level) : goal.xp;
  return Math.max(0, Math.ceil((targetXp - currentXp) / task.xp));
}

export function getPetPlan(
  task: PetTask,
  goal: PetGoal,
  currentXp: number,
  setup: PetSetup
): PetPlan {
  const tasks = getTasksToGoal(task, goal, currentXp);
  const { secondsPerTask, goldPerTask } = getPetTaskRates(task, setup);
  const { used, received } = getItemsPerTask(task, setup);
  const toTotals = (items: { id: number; amount: number }[]) =>
    items.map(({ id, amount }) => ({
      name: getItem(id)?.name ?? `Item ${id}`,
      amount: amount * tasks,
    }));

  return {
    tasks,
    seconds: tasks * secondsPerTask,
    xp: tasks * task.xp,
    gold: tasks * goldPerTask,
    materials: toTotals(used),
    loot: toTotals(received).sort((a, b) => b.amount - a.amount),
  };
}
