import { existsSync } from "node:fs";
import { getItemImage, getItemWikiName, isEnchanted } from "@/utils/equipmentHelper";
import { getAllItems, getItem } from "@/utils/gamedata/items";
import { sumItemStats } from "@/utils/itemStats";
import {
  computeGameSell,
  getIndexedItem,
  getNegotiationPotionId,
  getRitualBuyRows,
  getRitualSacrificeRows,
} from "@/utils/market";

const byKey = (key: string) => {
  const item = getAllItems().find((i) => i.key === key);
  if (!item) throw new Error(`No item ${key}`);
  return item;
};

describe("item data", () => {
  it("has unique ids and readable names", () => {
    const items = getAllItems();
    expect(new Set(items.map(({ id }) => id)).size).toBe(items.length);
    expect(items.filter(({ name }) => !name || name.includes("_"))).toEqual([]);
  });

  it("finds items by number or text and ignores empty slots", () => {
    expect(getItem("35")?.name).toBe("Iron Bar");
    expect(getItem(0)?.name).toBe("Spruce Log");
    expect(getItem(-1)).toBeNull();
    expect(getItem(null)).toBeNull();
    expect(getItem(undefined)).toBeNull();
  });

  it("includes the newest gear with its icon", () => {
    ["arcane_wand", "the_turkey_destroyer", "brewers_hat", "pet_tower"].forEach((key) => {
      const item = byKey(key);
      expect(existsSync(`public${getItemImage(item)}`)).toBe(true);
    });
  });
});

describe("equipment", () => {
  it("adds up bonuses of worn items", () => {
    const stats = sumItemStats([
      byKey("otherworldly_staff").id,
      byKey("citadel_helmet").id,
      -1,
      null,
    ]);
    expect(stats).toMatchObject({
      strength: 3,
      accuracy: 3,
      magicStrength: 179,
      magicAccuracy: 149,
      magicDefence: 70,
      archeryStrength: 0,
    });
  });

  it("tells enchanted jewellery from the Enchanted Robe", () => {
    const robe = byKey("enchanted_robe");
    const ring = byKey("gold_ring_enchanted");
    expect(isEnchanted(robe)).toBe(false);
    expect(getItemImage(robe)).toBe("/gameimages/enchanted_robe.png");
    expect(getItemWikiName(robe)).toBe("Enchanted Robe");
    expect(isEnchanted(ring)).toBe(true);
    expect(getItemImage(ring)).toBe("/gameimages/gold_ring.png");
    expect(getItemWikiName(ring)).toBe("Enchanting");
  });

  it("opens one wiki page for all tiers of a combat pet", () => {
    expect(getItemWikiName(byKey("pet_melee_tier_8"))).toBe("Lil' Fighter");
  });
});

describe("market", () => {
  it("knows new items and current values", () => {
    expect(getIndexedItem(byKey("arcane_wand").id)).toMatchObject({
      name: "Arcane Wand",
      value: 250000,
      canSellToGame: true,
    });
    expect(byKey("exceptional_scroll_of_mining").value).toBe(5000);
    expect(getItem(getNegotiationPotionId())?.name).toBe("Potion of Negotiation");
  });

  it("adds shop bonuses together", () => {
    expect(computeGameSell(1000, true, true)).toBe(1150);
  });
});

describe("ritual power", () => {
  const price = (key: string, sell: number, volume: number, buy = 0) => ({
    itemId: byKey(key).id,
    lowestSellPrice: sell,
    lowestPriceVolume: volume,
    highestBuyPrice: buy,
    highestPriceVolume: buy ? 1 : 0,
    dailyAveragePrice: 0,
  });

  it("matches the values on the wiki", () => {
    expect(byKey("spruce_log").ritualPower).toBe(11);
    expect(byKey("pine_log").ritualPower).toBe(18);
  });

  it("raises the power of untradeable items and skips removed ones", () => {
    expect(byKey("griffin_key")).toMatchObject({ untradeable: true, ritualPower: 22499 });
    expect(byKey("raw_shrimp").ritualPower).toBeUndefined();
  });

  it("prices power bought from players", () => {
    const rows = getRitualBuyRows([
      price("spruce_log", 22, 100),
      price("pine_log", 18, 0),
    ]);
    expect(rows).toEqual([
      expect.objectContaining({ name: "Spruce Log", goldPerPower: 2, totalPower: 1100 }),
    ]);
  });

  it("values owned items at the better of the game and player price", () => {
    const rows = getRitualSacrificeRows([price("spruce_log", 0, 0, 33)], true, false);
    const row = (key: string) => rows.find(({ itemId }) => itemId === byKey(key).id);
    expect(row("spruce_log")).toMatchObject({ sellsFor: 33, goldPerPower: 3 });
    expect(row("griffin_key")).toMatchObject({ sellsFor: 11000, untradeable: true });
  });
});
