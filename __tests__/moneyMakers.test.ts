import type { LatestPriceEntry } from "@/types/market.types";
import type { Player } from "@/types/player.types";
import {
  findTask,
  getMoneyMakers,
  isTimed,
  keepBestPerSkill,
  type MoneyMakerSetup,
} from "@/utils/calculator/moneyMakers";
import { ALL_SKILLS } from "@/utils/calculator/playerState";
import { XP_TABLE } from "@/utils/common/constants/xpTable";
import { getAllItems } from "@/utils/gamedata/items";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";

const itemByKey = (key: string) => {
  const item = getAllItems().find((i) => i.key === key);
  if (!item) throw new Error(`No item ${key}`);
  return item;
};
const price = (
  key: string,
  dailyAveragePrice: number,
  rest: Partial<LatestPriceEntry> = {}
): LatestPriceEntry => ({
  itemId: itemByKey(key).id,
  dailyAveragePrice,
  lowestSellPrice: 0,
  lowestPriceVolume: 0,
  highestBuyPrice: 0,
  highestPriceVolume: 0,
  ...rest,
});
const volumes = (amounts: Record<string, number>) =>
  Object.fromEntries(
    Object.entries(amounts).map(([key, tradeVolume]) => {
      const { id } = itemByKey(key);
      return [id, { itemId: id, tradeVolume }];
    })
  );
const makePlayer = (player: Partial<Player>) =>
  ({ skillExperiences: {}, upgrades: {}, ...player }) as unknown as Player;

const get = (id: string, setup: Partial<MoneyMakerSetup> = {}) => {
  const method = getMoneyMakers({
    mode: "market",
    prices: [],
    capes: false,
    outfits: false,
    ...setup,
  }).find((m) => m.id === id);
  if (!method) throw new Error(`No method ${id}`);
  return method;
};

it("finds a different game task for every timed calculator item", () => {
  ALL_SKILLS.forEach((skill) => {
    const items = SKILL_ITEMS_MAP[skill].filter(isTimed);
    const keys = items.map((item) => {
      const task = findTask(skill, item);
      if (!task) throw new Error(`No task for ${skill} ${item.name}`);
      return task.key;
    });
    expect(new Set(keys).size).toBe(items.length);
  });
});

describe("prices", () => {
  it("sells on the market after tax when it pays more than the game", () => {
    const coal = get("mining:coal_ore", { prices: [price("coal_ore", 100)] });
    const actions = 3600 / coal.secondsPerAction;
    expect(coal.goldPerHour).toBeCloseTo(actions * 99);
    expect(coal.income[0].source).toBe("market");
  });

  it("sells to the game when the market pays less", () => {
    const coal = get("mining:coal_ore", { prices: [price("coal_ore", 1)] });
    expect(coal.income[0]).toMatchObject({
      source: "game",
      price: itemByKey("coal_ore").value,
    });
  });

  it("takes off materials and the gold for planks", () => {
    const plank = get("carpentry:spruce_plank", {
      prices: [price("spruce_plank", 200), price("spruce_log", 40)],
    });
    const actions = 3600 / plank.secondsPerAction;
    expect(plank.goldPerHour).toBeCloseTo(actions * (198 - 40 - 50));
  });

  it("marks materials without a market price", () => {
    const plank = get("carpentry:spruce_plank", {
      prices: [price("spruce_plank", 200)],
    });
    expect(plank.costs.some(({ source }) => source === "unknown")).toBe(true);
    expect(plank.hardToTrade).toBe(true);
  });

  it("ignores the market for ironmen", () => {
    const plank = get("carpentry:spruce_plank", {
      mode: "ironman",
      prices: [price("spruce_plank", 99999), price("spruce_log", 99999)],
    });
    const actions = 3600 / plank.secondsPerAction;
    expect(plank.goldPerHour).toBeCloseTo(
      actions *
        (itemByKey("spruce_plank").value - itemByKey("spruce_log").value - 50)
    );
    expect(plank.hardToTrade).toBe(false);
    expect(plank.needsMaterials).toBe(true);
    expect(get("invocation:lost_temple").needsMaterials).toBe(false);
  });
});

describe("demand", () => {
  const prices = [price("coal_ore", 100)];

  it("flags a day of loot that the market can't take", () => {
    const { neededPerDay } = get("mining:coal_ore", {
      prices,
      summary: volumes({ coal_ore: 1 }),
    }).demand!;
    const withVolume = (coal_ore: number) =>
      get("mining:coal_ore", { prices, summary: volumes({ coal_ore }) });
    expect(withVolume(neededPerDay - 1).hardToTrade).toBe(true);
    expect(withVolume(neededPerDay + 1).hardToTrade).toBe(false);
  });

  it("is unknown without trade volumes", () => {
    const coal = get("mining:coal_ore", { prices });
    expect(coal.demand).toBeNull();
    expect(coal.hardToTrade).toBe(false);
  });

  it("counts items that were not traded at all", () => {
    const coal = get("mining:coal_ore", { prices, summary: {} });
    expect(coal.demand?.tradedPerDay).toBe(0);
    expect(coal.hardToTrade).toBe(true);
  });
});

describe("player", () => {
  const seeds = [price("carrot", 400), price("carrot_seed", 1000)];

  it("locks tasks above the player's level", () => {
    const player = makePlayer({ skillExperiences: { mining: XP_TABLE[10] } });
    expect(get("mining:copper_ore", { player }).unlocked).toBe(true);
    expect(get("mining:coal_ore", { player }).unlocked).toBe(false);
    expect(get("mining:coal_ore").unlocked).toBe(true);
  });

  it("saves seeds with Farming Trickery", () => {
    const upgrades = { farmingTrickery: 2 } as unknown as Player["upgrades"];
    const seedsUsed = (player?: Player) =>
      get("farming:carrot", { player, prices: seeds }).costs[0].perHour;
    expect(seedsUsed(makePlayer({ upgrades }))).toBeCloseTo(seedsUsed() * 0.8);
  });

  it("speeds up with skill capes from level 90", () => {
    const speed = (level: number, capes: boolean) =>
      get("mining:coal_ore", {
        capes,
        player: makePlayer({ skillExperiences: { mining: XP_TABLE[level] } }),
      }).secondsPerAction;
    expect(speed(89, true)).toBe(speed(89, false));
    expect(speed(90, true)).toBeLessThan(speed(90, false));
    expect(speed(120, true)).toBeLessThan(speed(110, true));
  });

  it("splits fish that are cooked automatically", () => {
    const player = makePlayer({
      skillExperiences: { fishing: XP_TABLE[120], cooking: XP_TABLE[120] },
      upgrades: { mostEfficientFisherman: 1 } as unknown as Player["upgrades"],
    });
    const { income } = get("fishing:perch", { player });
    const amounts = Object.fromEntries(income.map((i) => [i.name, i.perHour]));
    expect(amounts["Cooked Perch"] / amounts["Raw Perch"]).toBeCloseTo(1 / 9);
  });
});

it("keeps the first method of each skill", () => {
  const methods = getMoneyMakers({
    mode: "ironman",
    prices: [],
    capes: false,
    outfits: false,
  }).sort((a, b) => b.goldPerHour - a.goldPerHour);
  const best = keepBestPerSkill(methods);
  expect(new Set(best.map(({ skill }) => skill)).size).toBe(best.length);
  expect(best[0]).toBe(methods[0]);
});
