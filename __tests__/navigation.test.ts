import { existsSync, readdirSync } from "fs";
import { join } from "path";
import { getActivePage, HOME, NAV_GROUPS } from "@/utils/navigation";
import { getRankingGroups, ticksToDate } from "@/utils/rankings";
import { getTargetFor, TRUE_MASTER_LEVEL } from "@/utils/calculator/targetLevel";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";

const APP = join(process.cwd(), "app");

/** Folders in brackets, such as (data), are not part of the address. */
const hasPage = (path: string) =>
  ["", ...readdirSync(APP).filter((name) => name.startsWith("("))].some((group) =>
    existsSync(join(APP, group, path, "page.tsx"))
  );

describe("menu", () => {
  it("leads only to pages that exist", () => {
    const missing = [HOME, ...NAV_GROUPS.flatMap(({ pages }) => pages)].filter(
      ({ href }) => !hasPage(href)
    );
    expect(missing).toEqual([]);
  });

  it.each([
    ["/", "/"],
    ["/calculator", "/calculator"],
    ["/calculator/pets", "/calculator/pets"],
    ["/market/shop", "/market"],
    ["/market/ritual", "/market/ritual"],
    ["/items/potion-of-ascension", "/items"],
    ["/player/HSK", "/search"],
    ["/clan/BDP", "/search"],
    ["/about", undefined],
  ])("marks the page of %s", (pathname, expected) => {
    expect(getActivePage(pathname)).toBe(expected);
  });
});

describe("rankings", () => {
  it("shows pets only the skills they have", () => {
    const groups = getRankingGroups("pet");
    expect(groups.map(({ title }) => title)).toEqual(["Skills"]);
    const skills = groups[0].options.map(({ value }) => value);
    expect(skills).toContain("mining");
    expect(skills).not.toContain("attack");
    expect(getRankingGroups("clan")).toHaveLength(3);
  });

  it("reads the dates of the game", () => {
    expect(ticksToDate(621_355_968_000_000_000)?.toISOString()).toBe(
      "1970-01-01T00:00:00.000Z"
    );
    expect(ticksToDate(0)).toBeUndefined();
  });
});

describe("target level", () => {
  it("is True Master for players at the highest level", () => {
    expect(getTargetFor(getXpForLevel(120), 90)).toBe(TRUE_MASTER_LEVEL);
  });

  it("comes back to a level for other players", () => {
    expect(getTargetFor(getXpForLevel(80), 90)).toBe(90);
    expect(getTargetFor(getXpForLevel(80), TRUE_MASTER_LEVEL)).toBe(120);
  });
});
