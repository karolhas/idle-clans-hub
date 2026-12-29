/** @jest-environment jsdom */
import { calculateBossStats } from "@/utils/bosses/calculations/bossStatsCalculator";
import { getClanUpgrades } from "@/utils/clan/clanUpgrades";
import {
  formatProfileDate,
  formatRole,
  formatTitle,
  getPreviousNames,
} from "@/utils/player/profileDetails";
import { categorizeUpgrades } from "@/utils/upgrades/calculations/upgradeCategorizer";
import { MAX_TIERS } from "@/utils/upgrades/constants/upgradeTiers";
import { cleanWikiHtml } from "@/utils/wiki/cleanWikiHtml";
import { findWikiPage, getAlternativeNames, getWikiPageUrl } from "@/utils/wiki/wikiPage";
import { PvmStats } from "@/types/pvm.types";
import { Upgrades } from "@/types/upgrades.types";

describe("profile details", () => {
  it("drops blank, repeated and current names", () => {
    expect(getPreviousNames(["", " ", null, "Old", "Old", "Now"], "Now")).toEqual(["Old"]);
    expect(getPreviousNames(null, "Now")).toEqual([]);
  });

  it("formats titles and roles", () => {
    expect(formatTitle("none")).toBeNull();
    expect(formatTitle(undefined)).toBeNull();
    expect(formatTitle("honourable")).toBe("Honourable");
    expect(formatRole("wikicontributor")).toBe("Wiki Contributor");
    expect(formatRole("qa")).toBe("QA");
    expect(formatRole("moderator")).toBe("Moderator");
  });

  it("formats dates and ignores placeholders", () => {
    expect(formatProfileDate("2023-04-08T07:26:03.928Z")).toBe("8 Apr 2023");
    expect(formatProfileDate("0001-01-01T00:00:00")).toBeNull();
    expect(formatProfileDate("nonsense")).toBeNull();
    expect(formatProfileDate(null)).toBeNull();
  });
});

describe("arcane tower", () => {
  it("is a floor, not boss kills", () => {
    const stats = { Zeus: 10, ArcaneTowerHighestFloor: 50 } as PvmStats;
    const result = calculateBossStats(stats);
    expect(result.bossTotal).toBe(10);
    expect(result.categorizedBosses.bosses).toEqual({ Zeus: 10 });
    expect(result.arcaneTowerFloor).toBe(50);
  });
});

describe("upgrades", () => {
  it("shows the new player upgrades and lists each one once", () => {
    const result = categorizeUpgrades({
      theTaskmaster: 10,
      upgrade_pet_whos_a_good_boy: 1,
      upgrade_bounty_hunter: 1,
    } as unknown as Upgrades);
    expect(result.general).toEqual({ theTaskmaster: 10 });
    expect(result.pets).toEqual({ upgrade_pet_whos_a_good_boy: 1 });
    expect(result.combat).toEqual({});
    expect(result.unlockedWithItems).toEqual({ upgrade_bounty_hunter: 1 });
    expect(MAX_TIERS("theTaskmaster")).toBe(10);
  });

  it("reads clan upgrades with and without tiers", () => {
    const upgrades = getClanUpgrades("[21, 72]", { clan_upgrade_turkey_society: 3 });
    const tierOf = (name: string) => upgrades.find((u) => u.name === name)?.tier;
    expect(tierOf("Yoink")).toBe(1);
    expect(tierOf("Event Marathon")).toBe(1);
    expect(tierOf("Turkey Society")).toBe(3);
    expect(tierOf("Royal Extermination")).toBe(0);
    expect(tierOf("Get Up")).toBe(0);
  });
});

describe("wiki", () => {
  it("cleans the page for the modal", () => {
    const html = cleanWikiHtml(
      `<div class="infobox"><div class="infobox-header">Iron bar</div>
       <div class="infobox-image"><span><img src="/w/images/thumb/1/14/Iron_bar.png/160px-Iron_bar.png"></span></div></div>
       <div id="toc"><h2>Contents</h2></div>
       <h2>Sources<span class="mw-editsection">[edit]</span></h2>
       <p onclick="x()"><a href="/w/Smithing">Smithing</a><a href="javascript:alert(1)">bad</a><script>x()</script></p>`,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector(".wiki-hero img")?.getAttribute("src")).toBe(
      "https://idleclans.wiki/w/images/thumb/1/14/Iron_bar.png/160px-Iron_bar.png",
    );
    expect(doc.querySelector("h2")?.textContent).toBe("Sources");
    expect(doc.querySelector("a")?.getAttribute("href")).toBe("https://idleclans.wiki/w/Smithing");
    expect(html).not.toMatch(/Contents|Iron bar<|javascript:|onclick|script/);
  });

  it("keeps item stats readable", () => {
    const html = cleanWikiHtml(
      `<div class="item-stats"><div class="entry"><div class="value">+2 STR</div><div class="value">+4 ACC</div></div></div>`,
    );
    expect(html).toContain("+2 STR +4 ACC");
  });

  it.each([
    ["Godlike_battle_axe", "Godlike_battleaxe"],
    ["Archers_hat", "Archer's_hat"],
    ["Dark_mages_hat", "Dark_mage's_hat"],
    ["Agility_cape_tier_4", "Agility_cape_(Tier_4)"],
    ["Rigour_cape_tier_1", "Attack_cape_(Tier_1)"],
    ["Green_leather_coat", "Green_coat"],
  ])("knows how the wiki spells %s", (name, wikiName) => {
    expect(getAlternativeNames(name)).toEqual([wikiName]);
  });

  it("does not respell names that already match", () => {
    expect(getAlternativeNames("Iron_bar")).toEqual([]);
  });

  it("builds page addresses", () => {
    expect(getWikiPageUrl("Iron bar")).toBe("https://idleclans.wiki/w/Iron_bar");
  });

  it("tries other spellings, then the wiki search", async () => {
    const page = { parse: { title: "Lil' wizard", text: { "*": "" } } };
    const reply = (body: unknown) => ({ ok: true, json: async () => body });
    const fetchMock = jest.fn(async (url: string) => {
      const params = new URL(url).searchParams;
      if (params.get("list") === "search") {
        return reply({ query: { search: [{ title: "Lil' wizard" }] } });
      }
      return reply(params.get("page") === "Lil' wizard" ? page : { error: { code: "missingtitle" } });
    });
    const originalFetch = global.fetch;
    global.fetch = fetchMock as unknown as typeof fetch;
    try {
      expect(await findWikiPage("Magic")).toBe(page);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(await findWikiPage("Wizrd pet", { fromBrowser: true })).toBe(page);
      expect(fetchMock.mock.calls.every(([url], i) => i < 2 || url.includes("origin="))).toBe(true);
    } finally {
      global.fetch = originalFetch;
    }
  });
});
