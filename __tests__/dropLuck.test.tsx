import { existsSync } from "node:fs";
import { join } from "node:path";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import DropsTab from "@/components/profile/DropsTab";
import { getBars } from "@/components/profile/LuckChart";
import { saveCharacter } from "@/lib/store/characters";
import type { Player } from "@/types/player.types";
import { getBoss } from "@/utils/bosses/bossData";
import { parseDropCounts } from "@/utils/bosses/dropCounts";
import {
  getChanceOfAny,
  getDistribution,
  getKillsForChance,
  getLuck,
  getUsualRange,
} from "@/utils/bosses/dropLuck";
import { GEMSTONE_ID } from "@/utils/bosses/rareDrops";
import bosses from "@/utils/bosses/bosses.json";
import clanBosses from "@/utils/bosses/clan_bosses.json";
import raids from "@/utils/bosses/raids.json";
import { getDropItemId } from "@/utils/bosses/dropItems";
import { getAllItems } from "@/utils/gamedata/items";
import { getDropSources } from "@/utils/items/dropSources";

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("chances", () => {
  it("counts the chance of at least one drop", () => {
    expect(getChanceOfAny(404, 0.01)).toBeCloseTo(0.983, 3);
    expect(getChanceOfAny(0, 0.01)).toBe(0);
    expect(getKillsForChance(0.01, 0.5)).toBe(69);
    expect(getKillsForChance(0.01, 0.9)).toBe(230);
    expect(getKillsForChance(1, 0.9)).toBe(1);
  });

  it.each([0, 1, 943, 200_000])("shares of %i kills add up to 1", (kills) => {
    expect(sum(getDistribution(kills, 0.01))).toBeCloseTo(1, 6);
  });

  it("tells what most players have", () => {
    expect(getUsualRange(getDistribution(943, 0.01))).toEqual([6, 13]);
  });

  it("keeps the chart short and with the player in it", () => {
    const many = getBars(getDistribution(200_000, 0.01));
    expect(many.length).toBeLessThanOrEqual(42);
    expect(sum(many.map(({ share }) => share))).toBeGreaterThan(0.95);
    expect(getBars(getDistribution(943, 0.01), 25).at(-1)?.to).toBe(25);
  });
});

describe("luck", () => {
  it("compares the player with others who have the same kills", () => {
    const unlucky = getLuck(943, 0.01, 6);
    expect(unlucky).toMatchObject({ title: "Unlucky", tier: "none" });
    expect(unlucky?.share).toBeCloseTo(0.83, 2);
    expect(getLuck(439, 0.005, 6)).toMatchObject({
      title: "Very lucky",
      tier: "orange",
    });
    expect(getLuck(943, 0.01, 500)).toMatchObject({ tier: "red" });
  });

  it("says nothing when it is too early", () => {
    expect(getLuck(3, 0.0075, 0)).toBeNull();
    expect(getLuck(0, 0.01, 1)).toBeNull();
    expect(getLuck(3, 0.0075, 1)?.title).toBe("Very lucky");
  });

  it("drops counts that are not valid", () => {
    expect(
      parseDropCounts('{"hsk":{"230":6,"1":-2,"2":"x","3":1.5},"bad":4}')
    ).toEqual({ hsk: { "230": 6 } });
  });
});

describe("drop data", () => {
  it("knows every item in the lists of drops", () => {
    const names = [
      ...bosses.bosses,
      ...clanBosses.clanBosses,
      ...raids.raids,
    ].flatMap(({ drops }) => drops.map(({ item }) => item));
    expect(names.filter((name) => !getDropItemId(name))).toEqual([]);
  });

  it("has the same gemstone chance for all six bosses", () => {
    const names = ["Griffin", "Devil", "Hades", "Zeus", "Medusa", "Chimera"];
    const chances = names.map(
      (name) =>
        getBoss(name)?.drops.find(({ item }) => item === "Godlike gemstone")
          ?.chance
    );
    expect(chances).toEqual(names.map(() => "1%"));
  });

  it("lists where an item drops", () => {
    const sources = getDropSources(GEMSTONE_ID);
    expect(sources).toHaveLength(6);
    expect(sources[0]).toMatchObject({ kind: "boss", chance: 1, amount: 1 });
    // A normal enemy and a raid with two chances
    const find = (name: string) => getDropSources(getDropItemId(name)!);
    expect(find("Stone Boots")).toMatchObject([
      { name: "Gargoyle", kind: "enemy", chance: 0.1 },
    ]);
    expect(find("Bloodmoon gem")).toMatchObject([
      { kind: "raid", chance: 0.02, highRoller: 0.1 },
    ]);
  });

  it("lists every source of an item once", () => {
    const repeated = getAllItems().filter(({ id }) => {
      const names = getDropSources(id).map(({ name }) => name);
      return new Set(names).size < names.length;
    });
    expect(repeated.map(({ name }) => name)).toEqual([]);
  });

  it("has a picture of everything that drops items", () => {
    const images = getAllItems().flatMap(({ id }) =>
      getDropSources(id).map(({ image }) => image)
    );
    const missing = [...new Set(images)].filter(
      (image) => !existsSync(join(process.cwd(), "public", image))
    );
    expect(missing).toEqual([]);
  });
});

describe("Drops tab", () => {
  const player = {
    username: "HSK",
    userId: "HSK",
    pvmStats: { Griffin: 184, Medusa: 292, Zeus: 467, Kronos: 9 },
  } as unknown as Player;
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        { type: 2, itemId: GEMSTONE_ID, timestamp: 1_790_000_000 },
        { type: 1, itemId: 0, timestamp: 1_790_000_000 },
      ],
    });
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  const open = () =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DropsTab player={player} />
      </QueryClientProvider>
    );

  it("shows other players only chances and their noted items", async () => {
    open();
    expect(screen.getByText("9.4")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(await screen.findByText("Latest rare items")).toBeInTheDocument();
    expect(screen.getByText(/^1 since/)).toBeInTheDocument();
  });

  it("tells the luck once the player types a number", () => {
    saveCharacter({ name: "HSK" });
    open();
    // Not filled in is not the same as none
    expect(screen.queryByText(/unlucky/i)).toBeNull();

    const input = screen.getByLabelText("Number of Godlike Gemstone you got");
    fireEvent.change(input, { target: { value: "6" } });
    expect(screen.getByText("Unlucky")).toBeInTheDocument();
    expect(screen.getByText("You")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "0" } });
    expect(screen.getByText("Very unlucky")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "One Godlike Gemstone less" })
    );
    expect(input).toHaveValue("");
    expect(screen.queryByText("Very unlucky")).toBeNull();
  });
});
