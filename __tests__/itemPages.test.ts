import { existsSync } from "node:fs";
import { fetchItemOffers, fetchItemPriceHistory } from "@/lib/api/itemMarket";
import type { PricePoint } from "@/types/itemMarket.types";
import { getItemImage } from "@/utils/equipmentHelper";
import { getAllItems, getItem } from "@/utils/gamedata/items";
import { getRecipesMaking, getRecipesUsing } from "@/utils/gamedata/recipes";
import {
  getItemBySlug,
  getItemPath,
  getItemSlug,
  getPageItems,
} from "@/utils/items/itemPages";
import { ITEM_CATEGORIES } from "@/utils/items/itemCategories";
import { findNearestPoint, getTicks } from "@/utils/items/priceChart";

const byName = (name: string) => {
  const item = getAllItems().find((i) => i.name === name);
  if (!item) throw new Error(`No item ${name}`);
  return item;
};

describe("item pages", () => {
  it("gives every item its own address", () => {
    const slugs = getPageItems().map(getItemSlug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter((slug) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))).toEqual([]);
    getPageItems().forEach((item) =>
      expect(getItemBySlug(getItemSlug(item))).toBe(item)
    );
  });

  it("only links to items that can be on the market", () => {
    expect(getItemPath(byName("Spruce Log").id)).toBe("/items/spruce-log");
    expect(getItemPath(byName("Gold").id)).toBeNull();
    expect(getItemPath(byName("Raw Roach").id)).toBeNull();
    expect(getItemPath(-5)).toBeNull();
  });

  it("puts every item in a category of the filter", () => {
    const known = ITEM_CATEGORIES.map(({ value }) => value);
    expect(
      getPageItems().filter(({ category }) => !category || !known.includes(category))
    ).toEqual([]);
    known.forEach((category) =>
      expect(getPageItems().some((item) => item.category === category)).toBe(true)
    );
    expect(byName("Steel Bar").category).toBe("ores");
    expect(byName("Normal Pickaxe").category).toBe("tools");
    expect(byName("Common Flax Essence").category).toBe("boosts");
  });

  it("has an icon for every page", () => {
    const missing = getPageItems().filter(
      (item) => !existsSync(`public${getItemImage(item)}`)
    );
    expect(missing).toEqual([]);
  });
});

describe("recipes", () => {
  it("finds how an item is made and what it is used for", () => {
    const [recipe] = getRecipesMaking(byName("Steel Bar").id);
    expect(recipe).toMatchObject({ skill: "smithing", levels: { smithing: 30 } });
    expect(recipe.costs.map(([id]) => getItem(id)?.name)).toContain("Coal Ore");
    expect(getRecipesUsing(byName("Coal Ore").id)).toContain(recipe);
  });

  it("only has items the game still has", () => {
    getPageItems().forEach(({ id }) =>
      getRecipesMaking(id).forEach(({ costs }) =>
        costs.forEach(([costId]) =>
          expect(getItem(costId)).toMatchObject({ id: costId })
        )
      )
    );
  });
});

describe("price chart", () => {
  it("covers all prices with rounded, whole ticks", () => {
    expect(getTicks(52, 101)).toEqual([40, 60, 80, 100, 120]);
    expect(getTicks(5, 7)).toEqual([5, 6, 7]);
    expect(getTicks(0, 3_799_796)).toEqual([0, 1e6, 2e6, 3e6, 4e6]);
  });

  it("keeps a flat line between two different ticks", () => {
    expect(getTicks(100, 100)).toEqual([90, 110]);
    expect(getTicks(1, 1)).toEqual([0, 2]);
  });

  it("finds the point closest to the pointer", () => {
    const points = [0, 100, 500].map((time) => ({ time }) as PricePoint);
    expect(findNearestPoint(points, -20)).toBe(0);
    expect(findNearestPoint(points, 260)).toBe(1);
    expect(findNearestPoint(points, 900)).toBe(2);
  });
});

describe("item market API", () => {
  const originalFetch = global.fetch;
  const answerWith = (body: unknown) => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => body,
    })) as unknown as typeof fetch;
  };
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("sorts offers from the best one", async () => {
    answerWith({
      lowestSellPricesWithVolume: [
        { key: 90, value: 2 },
        { key: 88, value: 5 },
      ],
      highestBuyPricesWithVolume: [
        { key: 50, value: 1 },
        { key: 53, value: 7 },
      ],
      averagePrice1Day: 64,
      averagePrice7Days: 78,
      averagePrice30Days: 73,
      tradeVolume1Day: 10,
    });
    const offers = await fetchItemOffers(2);
    expect(offers.sellOffers[0]).toEqual({ price: 88, volume: 5 });
    expect(offers.buyOffers[0]).toEqual({ price: 53, volume: 7 });
  });

  it("reads price history", async () => {
    answerWith([
      {
        timestamp: "2026-12-30T00:00:00Z",
        lowesSellPrice: 52,
        highestSellPrice: 122,
        averagePrice: 89,
        tradeVolume: 26652,
      },
    ]);
    expect(await fetchItemPriceHistory(2, "30d")).toEqual([
      {
        time: Date.UTC(2026, 11, 30),
        average: 89,
        low: 52,
        high: 122,
        volume: 26652,
      },
    ]);
  });
});
