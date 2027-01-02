import { existsSync, readdirSync } from "fs";
import { join } from "path";
import { getGuidePicture, GUIDE_COVERS } from "@/utils/guides/guide-pictures";
import { guides } from "@/utils/guides/guides-data";
import { getActivePage, HOME, NAV_GROUPS } from "@/utils/navigation";
import { EMPTY_PICTURES, PICTURES } from "@/utils/pictures";
import { getRankingGroups, ticksToDate } from "@/utils/rankings";
import { getTargetFor, TRUE_MASTER_LEVEL } from "@/utils/calculator/targetLevel";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";

const APP = join(process.cwd(), "app");
const PUBLIC = join(process.cwd(), "public");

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

describe("pictures", () => {
  /** Exact names: on the server, unlike on Windows, Gold.png is not gold.png. */
  const isMissing = (path: string) => {
    const [folder, file] = path.slice(1).split("/");
    return !readdirSync(join(PUBLIC, folder)).includes(file);
  };

  it("are there for every part of the Hub", () => {
    const pictures = [PICTURES, EMPTY_PICTURES, GUIDE_COVERS].flatMap((group) =>
      Object.values<string>(group)
    );
    expect(pictures.filter(isMissing)).toEqual([]);
  });

  it("are there for every guide", () => {
    const pictures = guides.map(({ slug }) => getGuidePicture(slug));
    expect(pictures.filter(isMissing)).toEqual([]);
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
