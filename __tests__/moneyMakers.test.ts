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
import { NO_POTIONS, type SavedLoadout } from "@/utils/calculator/loadouts";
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

describe("odd trades", () => {
  const sellPrice = (entry: LatestPriceEntry, dayPrices?: number[]) =>
    get("mining:coal_ore", {
      prices: [entry],
      summary: {
        [entry.itemId]: {
          itemId: entry.itemId,
          tradeVolume: 1e6,
          prices: dayPrices,
        },
      },
    }).income[0].price / 0.99;

  it("sells at the usual price when a few trades raised the average", () => {
    const coal = price("coal_ore", 500);
    expect(sellPrice(coal, [280, 280, 282, 284, 726])).toBeCloseTo(282);
    expect(sellPrice(coal, [280, 284])).toBeCloseTo(282);
    expect(sellPrice(coal, [])).toBeCloseTo(500);
    expect(sellPrice(coal)).toBeCloseTo(500);
  });

  it("keeps the average when it is the lower one", () => {
    expect(sellPrice(price("coal_ore", 40), [300, 300, 35])).toBeCloseTo(40);
  });

  it("stays within the offers on the market", () => {
    const offers = { highestBuyPrice: 110, lowestSellPrice: 120 };
    expect(sellPrice(price("coal_ore", 100, offers))).toBeCloseTo(110);
    expect(sellPrice(price("coal_ore", 200, offers))).toBeCloseTo(120);
    expect(sellPrice(price("coal_ore", 115, offers))).toBeCloseTo(115);
  });

  it("buys materials at the higher of the two prices", () => {
    const log = price("spruce_log", 40);
    const buyPrice = (prices: number[]) =>
      get("carpentry:spruce_plank", {
        prices: [log],
        summary: { [log.itemId]: { itemId: log.itemId, tradeVolume: 1, prices } },
      }).costs.find(({ id }) => id === log.itemId)?.price;
    expect(buyPrice([60, 60, 1])).toBe(60);
    expect(buyPrice([20, 20])).toBe(40);
  });
});

describe("gear", () => {
  const prices = [price("coal_ore", 100), price("gold_ore", 100)];
  const wear = (equipment: Record<string, string>, level = 120) =>
    makePlayer({
      skillExperiences: { mining: XP_TABLE[level], smithing: XP_TABLE[level] },
      equipment: Object.fromEntries(
        Object.entries(equipment).map(([slot, key]) => [slot, itemByKey(key).id])
      ) as Player["equipment"],
    });
  const loadout = (
    name: string,
    gear: Record<string, string>,
    tool?: string
  ): SavedLoadout => ({
    name,
    gear: Object.fromEntries(
      Object.entries(gear).map(([slot, key]) => [slot, itemByKey(key).id])
    ),
    ...(tool && { tool: itemByKey(tool).id }),
    potions: NO_POTIONS,
    enchantments: "none",
  });
  const speed = (id: string, setup: Partial<MoneyMakerSetup>) =>
    get(id, { prices, ...setup }).speedBoost;
  const TOOL = 20;

  it("counts the worn cape only where it works", () => {
    const miner = wear({ cape: "mining_cape_tier_4" });
    expect(speed("mining:coal_ore", { player: miner })).toBe(TOOL + 20);
    expect(speed("smithing:bronze_bar", { player: miner })).toBe(TOOL);
    const completionist = wear({ cape: "completionist_cape_tier_4" });
    expect(speed("smithing:bronze_bar", { player: completionist })).toBe(
      TOOL + 20
    );
  });

  it("counts the worn outfit, tool and gloves", () => {
    const player = wear({
      head: "miners_helmet",
      body: "miners_jacket",
      gloves: "mining_gloves",
      rightHand: "otherworldly_pickaxe",
    });
    const coal = get("mining:coal_ore", { player, prices });
    expect(coal.speedBoost).toBe(25 + 4);
    const actions = 3600 / coal.secondsPerAction;
    expect(coal.income[0].perHour).toBeCloseTo(actions * 1.05);
  });

  it("sells the coal from the guardian's lamp", () => {
    const player = wear({ rightHand: "guardians_lamp" });
    const gold = get("mining:gold_ore", { player, prices });
    const perHour = Object.fromEntries(
      gold.income.map((item) => [item.name, item.perHour])
    );
    expect(gold.speedBoost).toBe(TOOL);
    expect(perHour["Coal Ore"]).toBeCloseTo(perHour["Gold Ore"] * 0.2);
  });

  it("uses a loadout when it earns more than the worn gear", () => {
    const loadouts = [
      loadout("Combat", { head: "ghostly_hood" }),
      loadout("Mining", { cape: "mining_cape_tier_4" }, "godlike_pickaxe"),
    ];
    const player = wear({});
    expect(get("mining:coal_ore", { player, prices, loadouts })).toMatchObject({
      loadout: "Mining",
      speedBoost: TOOL + 20,
    });
    expect(
      get("smithing:bronze_bar", { player, prices, loadouts }).loadout
    ).toBeUndefined();
  });

  it("does not use gear above the player's level", () => {
    const loadouts = [
      loadout("Cape", { cape: "mining_cape_tier_4" }),
      loadout("Tool", {}, "otherworldly_pickaxe"),
    ];
    const at = (level: number) =>
      get("mining:coal_ore", { player: wear({}, level), prices, loadouts });
    expect(at(99).loadout).toBeUndefined();
    expect(at(100).loadout).toBe("Tool");
    expect(at(120).loadout).toBe("Cape");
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
