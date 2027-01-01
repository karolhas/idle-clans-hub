/** @jest-environment node */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET } from "@/app/cards/[type]/[name]/[theme]/route";
import { renderCard } from "@/lib/cards/renderCard";
import { parseThemeColors } from "@/lib/cards/themeColors";
import type { ClanCardData, PlayerCardData } from "@/lib/cards/cardData";
import type { ClanData } from "@/types/clan.types";
import type { Player } from "@/types/player.types";
import type { PvmStats } from "@/types/pvm.types";
import { getBossStats, getSkillStats } from "@/utils/player/playerStats";
import { THEMES } from "@/utils/preferences/themes";
import {
  formatShort,
  getClanCard,
  getPicturePaths,
  getPlayerCard,
} from "@/utils/share/cardContent";
import { getProfileMetadata } from "@/utils/share/profileMetadata";
import { getCardPath, getShareUrl } from "@/utils/share/shareLinks";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";

jest.mock("@/lib/cards/renderCard", () => ({
  renderCard: jest.fn(async () => new Response("picture")),
}));

const withXp = (xp: number) =>
  Object.fromEntries(SKILL_ORDER.map((skill) => [skill, xp]));

const getData = (player: Partial<Player>, xp: number): PlayerCardData => {
  const pvmStats = { Zeus: 600, Hades: 3 } as PvmStats;
  const ranking = {
    username: "Ann",
    totalLevelResult: { totalLevel: 0, score: 0, rank: 12 },
    fields: {
      magic: { score: xp, rank: 8815, expCapDate: 0 },
      zeus: { score: 600, rank: 700, expCapDate: 0 },
      hades: { score: 3, rank: 12_000, expCapDate: 0 },
    },
  };
  return {
    player: {
      username: "Ann",
      gameMode: "default",
      guildName: null,
      pvmStats,
      ...player,
    } as Player,
    skills: getSkillStats(withXp(xp), ranking),
    bosses: getBossStats(pvmStats, ranking),
    rank: 12,
  };
};

describe("links and pictures", () => {
  it("leaves the default theme out of the link", () => {
    expect(getShareUrl("player", "Ann")).toBe(
      "https://idleclanshub.vercel.app/player/Ann"
    );
    expect(getShareUrl("clan", "Best clan", "elite")).toBe(
      "https://idleclanshub.vercel.app/clan/Best%20clan/elite"
    );
    expect(getCardPath("player", "Ann")).toBe("/cards/player/Ann/great");
  });

  it("gives every theme its picture, but one address for search engines", () => {
    const metadata = getProfileMetadata("player", "Ann", "godlike");
    expect(metadata.alternates?.canonical).toBe(
      "https://idleclanshub.vercel.app/player/Ann"
    );
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: "https://idleclanshub.vercel.app/cards/player/Ann/godlike",
      }),
    ]);
  });
});

describe("theme colours", () => {
  const themes = parseThemeColors(
    readFileSync(join(process.cwd(), "app/styles/tokens.css"), "utf8")
  );
  const source = readFileSync(
    join(process.cwd(), "components/cards/ShareCard.tsx"),
    "utf8"
  );

  it.each(THEMES.map(({ id }) => id))("are complete for %s", (theme) => {
    const used = [...source.matchAll(/colors(?:\.|\[")([a-z-]+)/g)].map(
      ([, name]) => name
    );
    const tiers = [...source.matchAll(/: \["([a-z-]+)", "([a-z-]+)"\]/g)];
    expect(tiers).toHaveLength(10);
    const names = [...used, ...tiers.flatMap(([, color, soft]) => [color, soft])];
    expect(names.filter((name) => !themes[theme][name])).toEqual([]);
  });
});

describe("card of a player", () => {
  it("shows levels while there are levels to gain", () => {
    const { skills } = getPlayerCard(getData({}, 33_300_000));
    expect(skills[0]).toMatchObject({
      name: "Magic",
      value: "110",
      tier: "purple",
    });
  });

  it("shows XP once every skill is at 120", () => {
    const { skills } = getPlayerCard(getData({}, 499_999_999));
    expect(skills[0]).toMatchObject({ value: "499M", tier: "orange" });
  });

  it("has one row of skills and no bosses that were never killed", () => {
    const { skills, bosses } = getPlayerCard(getData({}, 0));
    expect(skills).toHaveLength(5);
    expect(bosses.map(({ value }) => value)).toEqual(["600", "3"]);
  });

  it("says who the player is with two badges at most", () => {
    const { badges } = getPlayerCard(
      getData(
        { equippedTitle: "renowned", roles: ["qa"], gameMode: "ironman" },
        0
      )
    );
    expect(badges.map(({ label }) => label)).toEqual(["Renowned", "Ironman"]);
  });

  it("loads every picture once", () => {
    const card = getPlayerCard(getData({ equippedTitle: "renowned" }, 0));
    expect(getPicturePaths(card)).toHaveLength(8);
  });

  it("never rounds up", () => {
    expect(formatShort(499_999_999)).toBe("499M");
    expect(formatShort(9_999)).toBe("9,999");
  });
});

describe("card of a clan", () => {
  const data = {
    clan: {
      clanName: "Ateria",
      isRecruiting: true,
      minimumTotalLevelRequired: 1500,
      memberlist: [{ memberName: "Bob", rank: 0 }],
    } as ClanData,
    name: "Ateria",
    skills: getSkillStats(withXp(0), null),
    bosses: [],
  } satisfies ClanCardData;

  it("shows how big it is and whom it takes", () => {
    const card = getClanCard(data);
    expect(card.badges[0].label).toBe("Recruiting from level 1,500");
    expect(card.facts[0]).toMatchObject({ name: "Members", value: "1/20" });
  });

  it("shows its best places once it is ranked", () => {
    const skills = data.skills.map((skill) =>
      skill.name === "mining" ? { ...skill, rank: 12 } : skill
    );
    expect(getClanCard({ ...data, skills }).skills[0]).toMatchObject({
      name: "Mining",
      value: "#12",
      tier: "gold",
    });
    expect(getClanCard(data).skills[0].value).toBe("1");
  });
});

describe("address of a card", () => {
  const originalFetch = global.fetch;
  const get = (type: string, name: string, theme: string) =>
    GET(new Request("https://hub.test"), {
      params: Promise.resolve({ type, name, theme }),
    });

  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("knows only players, clans and the themes of the Hub", async () => {
    global.fetch = jest.fn();
    expect((await get("pet", "Ann", "great")).status).toBe(404);
    expect((await get("constructor", "Ann", "great")).status).toBe(404);
    expect((await get("player", "Ann", "pink")).status).toBe(404);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("does not let the CDN keep a failure", async () => {
    global.fetch = jest.fn(async () => new Response(null, { status: 404 }));
    expect((await get("player", "Nobody", "great")).status).toBe(404);

    global.fetch = jest.fn(async () => new Response(null, { status: 429 }));
    const refused = await get("player", "Ann", "great");
    expect(refused.status).toBe(502);
    expect(refused.headers.get("cache-control")).toBeNull();
  });

  it("does not keep the card of a player whose name differs in case", async () => {
    global.fetch = jest.fn(async () =>
      Response.json(getData({ skillExperiences: withXp(0) }, 0).player)
    );
    await get("player", "ann", "great");
    expect(renderCard).toHaveBeenLastCalledWith(
      expect.anything(),
      "great",
      { "Cache-Control": "no-store" }
    );
  });

  it("is drawn without places when the rankings don't answer", async () => {
    global.fetch = jest.fn(async (url) =>
      String(url).includes("/Player/profile/")
        ? Response.json(getData({ skillExperiences: withXp(0) }, 0).player)
        : new Response(null, { status: 500 })
    ) as typeof fetch;
    expect((await get("player", "Ann", "great")).status).toBe(200);
    expect(renderCard).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Ann" }),
      "great",
      expect.anything()
    );
  });
});
