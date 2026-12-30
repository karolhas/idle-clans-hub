import type { PetTask, PetUpgrades } from "@/types/pet.types";
import { parseAmount } from "@/utils/calculator/format";
import {
  createMarketPrice,
  getGamePrice,
  getPetPlan,
  getPetTaskRates,
  getPetTasks,
  getTasksToGoal,
  type PetSetup,
} from "@/utils/calculator/petCalculator";
import { ALL_SKILLS } from "@/utils/calculator/playerState";
import { XP_TABLE } from "@/utils/common/constants/xpTable";
import { getAllItems } from "@/utils/gamedata/items";
import type { SkillType } from "@/types/calculator.types";

const setup = (
  upgrades: Partial<PetUpgrades> = {},
  petExperiences: Record<string, number> = {}
): PetSetup => ({
  upgrades: {
    collar: false,
    demonPet: false,
    goodBoy: false,
    fishie: false,
    minerals: false,
    ...upgrades,
  },
  petExperiences,
  getPrice: getGamePrice,
});

const find = (skill: SkillType, name: string): PetTask => {
  const task = getPetTasks(skill).find((t) => t.name === name);
  if (!task) throw new Error(`No task ${name}`);
  return task;
};
const itemId = (key: string) => getAllItems().find((i) => i.key === key)!.id;

describe("pet tasks", () => {
  it("has a level 1 task for every skilling pet", () => {
    ALL_SKILLS.forEach((skill) => {
      expect(getPetTasks(skill).some(({ level }) => level === 1)).toBe(true);
    });
  });

  // Times and XP per hour from the pet pages on the wiki
  it.each<[SkillType, string, number, number]>([
    ["cooking", "Cooked Perch", 14, 4114],
    ["enchanting", "Rare Enchantment", 30, 10800],
    ["plundering", "Small Village", 130, 3323],
    ["invocation", "The Lost Temple", 330, 1418],
    ["brewing", "Potion of Negotiation", 260, 14469],
  ])("matches the wiki for %s: %s", (skill, name, seconds, xpPerHour) => {
    const rates = getPetTaskRates(find(skill, name), setup());
    expect(rates.secondsPerTask).toBe(seconds);
    expect(Math.floor(rates.xpPerHour)).toBe(xpPerHour);
  });
});

describe("pet plans", () => {
  const tuna = find("cooking", "Cooked Tuna");

  it("cooks 50k tunas", () => {
    const plan = getPetPlan(tuna, { type: "tasks", count: 50000 }, 0, setup());
    expect(plan.seconds / 86400).toBeCloseTo(60.76, 2);
    expect(plan.xp).toBe(12_750_000);
    expect(plan.materials).toEqual([{ name: "Raw Tuna", amount: 50000 }]);
    expect(plan.loot).toEqual([{ name: "Cooked Tuna", amount: 50000 }]);
  });

  it("speeds up by 10% per upgrade", () => {
    expect(getPetTaskRates(tuna, setup({ collar: true })).secondsPerTask).toBeCloseTo(94.5);
    expect(
      getPetTaskRates(tuna, setup({ collar: true, demonPet: true })).secondsPerTask
    ).toBeCloseTo(84);
  });

  it("counts tasks to a level or XP and stops at a reached goal", () => {
    expect(getTasksToGoal(tuna, { type: "level", level: 110 }, XP_TABLE[110] - 256)).toBe(2);
    expect(getTasksToGoal(tuna, { type: "xp", xp: 255 }, 0)).toBe(1);
    expect(getTasksToGoal(tuna, { type: "level", level: 10 }, XP_TABLE[50])).toBe(0);
  });
});

describe("pet gold", () => {
  it("takes off the value of used items", () => {
    const task = find("carpentry", "Spruce Plank");
    const plank = getGamePrice(itemId("spruce_plank"));
    // Only the log: pets do not pay the gold cost
    expect(getPetTaskRates(task, setup()).goldPerTask).toBe(plank - 6);
  });

  it("doubles loot only where the upgrade applies", () => {
    const all = setup({ goodBoy: true, fishie: true, minerals: true });
    const ratio = (task: PetTask) =>
      getPetTaskRates(task, all).goldPerTask / getPetTaskRates(task, setup()).goldPerTask;
    expect(ratio(find("fishing", "Raw Cod"))).toBeCloseTo(1.3);
    expect(ratio(find("woodcutting", "Oak Log"))).toBeCloseTo(1.1);
    expect(ratio(find("cooking", "Cooked Tuna"))).toBeCloseTo(1);
  });

  it("raises plunder loot with other pets, but not its XP", () => {
    const village = find("plundering", "Small Village");
    const low = getPetTaskRates(village, setup());
    const high = getPetTaskRates(
      village,
      setup({}, { agility: XP_TABLE[70], woodcutting: XP_TABLE[70] })
    );
    expect(high.successChance).toBe(100);
    expect(high.goldPerTask).toBeGreaterThan(low.goldPerTask * 3);
    expect(high.xpPerHour).toBe(low.xpPerHour);
  });

  it("uses market averages and falls back to the game's price", () => {
    const price = (key: string, dailyAveragePrice: number) => ({
      itemId: itemId(key),
      dailyAveragePrice,
      lowestSellPrice: 9999,
      lowestPriceVolume: 1,
      highestBuyPrice: 15,
      highestPriceVolume: 1,
    });
    const getPrice = createMarketPrice([price("spruce_log", 20), price("oak_log", 0)]);
    expect(getPrice(itemId("spruce_log"))).toBe(20);
    expect(getPrice(itemId("oak_log"))).toBe(15);
    expect(getPrice(itemId("pine_log"))).toBe(10);
    expect(getPrice(itemId("gold"))).toBe(1);
  });
});

it("reads typed amounts", () => {
  expect(["50k", "1.5m", "12 345", "1,000", "", "abc"].map(parseAmount)).toEqual([
    50000, 1500000, 12345, 1000, 0, 0,
  ]);
});
