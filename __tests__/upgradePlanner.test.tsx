import { existsSync } from "fs";
import { join } from "path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import UpgradeSummary from "@/components/upgrades/UpgradeSummary";
import type { LatestPriceEntry } from "@/types/market.types";
import type { Player } from "@/types/player.types";
import type { MoneyMaker } from "@/utils/calculator/moneyMakers";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import {
  formatHours,
  getPlanCost,
  getUpgradePlans,
  groupUpgradePlans,
  keepValidSteps,
} from "@/utils/upgrades/planner";
import { parseUpgradePlans } from "@/utils/upgrades/savedPlans";

const makePlayer = (player: Partial<Record<keyof Player, unknown>> = {}) =>
  ({
    username: "HSK",
    gameMode: "default",
    skillExperiences: {},
    upgrades: {},
    ...player,
  }) as unknown as Player;

const NEGOTIATION_TECHNIQUES = 699;
const prices = [
  { itemId: NEGOTIATION_TECHNIQUES, dailyAveragePrice: 0, lowestSellPrice: 8_000_000 },
] as LatestPriceEntry[];

const getPlan = (key: string, player: Player, list = prices) => {
  const plan = getUpgradePlans(player, list).find((entry) => entry.key === key);
  if (!plan) throw new Error(`No upgrade ${key}`);
  return plan;
};

describe("upgrade plans", () => {
  it("have a picture and an effect for every upgrade", () => {
    const broken = getUpgradePlans(makePlayer()).filter(
      ({ key, effect }) =>
        !effect ||
        /[#]|undefined/.test(effect) ||
        !existsSync(join(process.cwd(), "public", getImagePath(key)))
    );
    expect(broken).toEqual([]);
  });

  it("count the tiers that are left", () => {
    const plan = getPlan("theLumberjack", makePlayer({ upgrades: { theLumberjack: 3 } }));
    expect(plan).toMatchObject({
      owned: 3,
      max: 5,
      effect: "80% chance to double logs",
      now: "60%",
      nextCost: 5_000_000,
      maxCost: 25_000_000,
      spent: 1_350_000,
    });
  });

  it("know all 190 inventory slots", () => {
    const plan = getPlan("keepItSpacious", makePlayer());
    expect(plan).toMatchObject({ max: 190, nextCost: 5416, maxCost: 265_426_935 });
  });

  it("say which levels are missing for the next tier", () => {
    const skillExperiences = { carpentry: getXpForLevel(50), smithing: getXpForLevel(39) };
    const player = makePlayer({ skillExperiences, upgrades: { housing: 1 } });
    expect(getPlan("housing", player).missingLevels).toEqual(["Smithing 40"]);
  });

  it("add the price of the item, the lowest offer when nobody traded it", () => {
    const plan = getPlan("lastNegotiation", makePlayer());
    expect(getPlanCost(plan, "next")).toBe(8_000_000);
    expect(groupUpgradePlans([plan]).market).toHaveLength(1);
  });

  it("do not let ironmen buy items or get upgrades closed to them", () => {
    const plans = getUpgradePlans(makePlayer({ gameMode: "ironman" }), prices);
    expect(plans.map(({ key }) => key)).not.toContain("teamwork");
    const { market, find } = groupUpgradePlans(plans);
    expect(market).toEqual([]);
    expect(find.map(({ key }) => key)).toContain("lastNegotiation");
  });
});

it("turns all tiers into the next one when one is left", () => {
  const plans = getUpgradePlans(makePlayer({ upgrades: { theLumberjack: 4 } }));
  expect(keepValidSteps({ theLumberjack: "max", theFisherman: "max" }, plans)).toEqual({
    theLumberjack: "next",
    theFisherman: "max",
  });
});

it("reads saved plans and drops what it does not know", () => {
  const saved = JSON.stringify({
    hsk: { gold: 5, picked: { theFisherman: "next", ninja: "soon" } },
    other: "broken",
  });
  expect(parseUpgradePlans(saved)).toEqual({
    hsk: { gold: 5, picked: { theFisherman: "next" } },
  });
  expect(parseUpgradePlans("[]")).toEqual({});
});

it.each([
  [0.001, "1 min"],
  [0.5, "30 min"],
  [14.2, "14 h"],
  [79, "3 days"],
])("writes %d hours as %s", (hours, text) => {
  expect(formatHours(hours)).toBe(text);
});

it("adds up the plan and leaves out what is bought by now", () => {
  const onRemove = jest.fn();
  const onGoldChange = jest.fn();
  render(
    <UpgradeSummary
      username="HSK"
      plans={getUpgradePlans(
        makePlayer({ upgrades: { theLumberjack: 4, bossSlayer: 1 } }),
        prices
      )}
      picked={{ theLumberjack: "next", lastNegotiation: "next", bossSlayer: "next" }}
      gold={8_000_000}
      onGoldChange={onGoldChange}
      onRemove={onRemove}
      bestTask={{ name: "Dragon Fruit", goldPerHour: 1_000_000 } as MoneyMaker}
    />
  );
  const list = within(screen.getByRole("list", { name: "Picked upgrades" }));
  expect(list.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("28,000,000")).toBeInTheDocument();
  expect(screen.getByText("About 20 h")).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole("button", { name: "Remove The Lumberjack from the plan" })
  );
  expect(onRemove).toHaveBeenCalledWith("theLumberjack");
  fireEvent.change(screen.getByLabelText("Gold you have"), {
    target: { value: "12,500,000 gp" },
  });
  expect(onGoldChange).toHaveBeenCalledWith(12_500_000);
});
