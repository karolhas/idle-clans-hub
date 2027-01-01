import { calculateResults } from "@/utils/calculator/calculate";
import { secondsWithDailyBoost } from "@/utils/calculator/dailyBoost";
import {
    ALL_SKILLS,
    applyPlayer,
    buildSkillBoosts,
    parseClanUpgradeIds,
    scrollsFromBoost,
} from "@/utils/calculator/playerState";
import {
    INITIAL_SKILL_BOOSTS,
    MAX_OUTFIT_PIECES,
} from "@/utils/gamedata/calculator-constants";
import { getAllItems } from "@/utils/gamedata/items";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";
import { XP_TABLE } from "@/utils/common/constants/xpTable";
import {
    CalculatorState,
    GatheringBuffs,
    GeneralBuffs,
    SkillBoosts,
    SkillType,
    UpgradeBuffs,
} from "@/types/calculator.types";
import { Player } from "@/types/player.types";

interface Options {
    boosts?: Partial<SkillBoosts>;
    general?: Partial<GeneralBuffs>;
    gathering?: Partial<GatheringBuffs>;
    upgrades?: Partial<UpgradeBuffs>;
    levels?: Partial<Record<SkillType, number>>;
    currentExp?: number;
    targetLevel?: number;
}

function makeState(
    skill: SkillType,
    item: string,
    options: Options = {}
): CalculatorState {
    const skillBoosts = Object.fromEntries(
        ALL_SKILLS.map((s) => [s, { ...INITIAL_SKILL_BOOSTS }])
    ) as Record<SkillType, SkillBoosts>;
    skillBoosts[skill] = { ...skillBoosts[skill], ...options.boosts };
    const potion = { active: false, cost: 0 };

    return {
        currentSkill: skill,
        selectedItem: item,
        skillBoosts,
        currentExp: options.currentExp ?? 0,
        targetLevel: options.targetLevel ?? 120,
        playerSkillExperiences: Object.fromEntries(
            Object.entries(options.levels ?? {}).map(([s, l]) => [s, XP_TABLE[l]])
        ),
        potions: {
            negotiationPotion: potion,
            trickeryPotion: potion,
            knowledgePotion: potion,
        },
        generalBuffs: {
            clanHouse: "none",
            personalHouse: "none",
            completionistCape: "none",
            holidayEvent: 0,
            bonusExperience: 0,
            offerTheyCanRefuse: false,
            gatherers: false,
            groupEffort: false,
            potioneering: false,
            ...options.general,
        },
        gatheringBuffs: {
            theFisherman: 0,
            powerForager: 0,
            theLumberjack: 0,
            efficientFisherman: 0,
            farmingTrickery: 0,
            smeltingMagic: 0,
            plankBargain: 0,
            ...options.gathering,
        },
        upgradeBuffs: {
            arrowCrafter: false,
            responsibleDrinking: false,
            delicateManufacturing: false,
            lastNegotiation: false,
            prestigiousWoodworking: false,
            betterFisherman: false,
            betterLumberjack: false,
            ...options.upgrades,
        },
    };
}

function calc(skill: SkillType, item: string, options: Options = {}) {
    const result = calculateResults(makeState(skill, item, options));
    if (!result) throw new Error(`${item} not found`);
    return result;
}

const row = (rows: { label: string }[], label: string) =>
    rows.find((r) => r.label === label) as
        | { label: string; total: number; perHour?: number }
        | undefined;

describe("maximum boosts from the wiki's Boosts page", () => {
    const max = (skill: SkillType): Partial<SkillBoosts> => ({
        tool: skill === "enchanting" ? "none" : "t7",
        skillCape: "t4",
        t3Scrolls: "4",
        knowledgePotion: true,
        outfitPieces: MAX_OUTFIT_PIECES[skill],
        guardiansTool: true,
    });

    it.each<[SkillType, string, number]>([
        ["crafting", "Leather Coat", 80],
        ["woodcutting", "Oak", 80],
        ["carpentry", "Oak", 75],
        ["fishing", "Trout", 80],
        ["cooking", "Trout", 80],
        ["mining", "Iron", 80],
        ["smithing", "Iron Bar", 75],
        ["foraging", "Nettle", 80],
        ["farming", "Potato", 80],
        ["agility", "Swimming", 80],
        ["plundering", "Farm", 80],
        // 75% on the page, which predates the brewer's outfit
        ["brewing", "Swiftness", 80],
        ["invocation", "The Lost Temple", 75],
    ])("%s reaches %s at +%d%% speed", (skill, item, speed) => {
        expect(calc(skill, item, { boosts: max(skill) }).speedBoost).toBe(speed);
    });

    it("gives 93% XP on gemstones", () => {
        const gem = calc("crafting", "Great (T2) Gem", {
            boosts: max("crafting"),
        });
        expect(gem.instant).toBe(true);
        expect(gem.xpBoost).toBeCloseTo(93);
        expect(gem.xpPerAction).toBeCloseTo(2000 * 1.93);
    });

    it("turns the enchanting cape and scrolls into XP", () => {
        const scroll = calc("enchanting", "Common Scroll", {
            boosts: { ...max("enchanting"), consumable: "rare" },
        });
        expect(scroll.xpBoost).toBeCloseTo(50);
        expect(scroll.xpPerAction).toBeCloseTo(7500);
    });
});

describe("XP boosts", () => {
    it("adds houses, consumable, holiday event and bonus experience", () => {
        const result = calc("farming", "Potato", {
            boosts: { consumable: "rare" },
            general: {
                clanHouse: "t6",
                personalHouse: "t5",
                holidayEvent: 25,
                bonusExperience: 10,
            },
        });
        expect(result.xpBoost).toBe(94);
        expect(result.xpPerAction).toBeCloseTo(75 * 1.94);
    });

    it("counts one cape only, the better of skill and completionist", () => {
        const speed = (skillCape: string, completionistCape: string) =>
            calc("mining", "Iron", {
                boosts: { skillCape },
                general: { completionistCape },
            }).speedBoost;
        expect(speed("t2", "t4")).toBe(20);
        expect(speed("t3", "t1")).toBe(15);
    });
});

describe("daily boost", () => {
    const HOUR = 3600;

    it("gives 2640 XP in 24 hours at 100 XP an hour", () => {
        const seconds = secondsWithDailyBoost(2640, 100 / HOUR, 130 / HOUR);
        expect(seconds).toBeCloseTo(24 * HOUR);
    });

    it("walks through 2h boosted and 2h cooldown", () => {
        const at = (xp: number) =>
            secondsWithDailyBoost(xp, 100 / HOUR, 130 / HOUR) / HOUR;
        expect(at(130)).toBeCloseTo(1);
        expect(at(260)).toBeCloseTo(2);
        expect(at(360)).toBeCloseTo(3);
        expect(at(590)).toBeCloseTo(5);
        // 4 boosts and 4 cooldowns are done after 16h, no boost for the last 8h
        expect(at(1840 + 100)).toBeCloseTo(17);
        expect(at(2640 + 130)).toBeCloseTo(25);
    });

    it("saves 1/11 of a long grind and reports both times", () => {
        const result = calc("farming", "Potato", { boosts: { xpBoost: true } });
        expect(
            result.totalSeconds / result.totalSecondsWithoutDaily
        ).toBeCloseTo(1 / 1.1, 3);
        expect(result.xpPerHourAverage).toBeCloseTo(result.xpPerHour * 1.1);
        expect(result.xpPerHourBoosted).toBeCloseTo(result.xpPerHour * 1.3);
    });

    it("applies in full to instant tasks", () => {
        const result = calc("enchanting", "Common Scroll", {
            boosts: { xpBoost: true },
        });
        expect(result.actions).toBe(Math.ceil(XP_TABLE[120] / 6500));
    });
});

describe("gathering", () => {
    it("gives 25% XP for the extra catch with Better Fisherman", () => {
        const options = { gathering: { theFisherman: 5 } };
        const plain = calc("fishing", "Piranha", options);
        const better = calc("fishing", "Piranha", {
            ...options,
            upgrades: { betterFisherman: true },
        });
        expect(plain.xpPerAction).toBeCloseTo(11.25);
        expect(better.xpPerAction).toBeCloseTo(11.25 * 1.25);
        expect(better.itemsPerHour).toBeCloseTo(better.actionsPerHour * 2);
    });

    it("does nothing for Better Lumberjack without The Lumberjack", () => {
        const result = calc("woodcutting", "Spruce", {
            upgrades: { betterLumberjack: true },
        });
        expect(result.xpPerAction).toBeCloseTo(7.5);
    });

    it("cooks fish only with the cooking level for it", () => {
        const cook = (cooking: number) =>
            calc("fishing", "Tuna", {
                gathering: { efficientFisherman: 5 },
                levels: { cooking },
            });
        expect(row(cook(1).extras, "Cooking XP")).toBeUndefined();
        expect(row(cook(120).extras, "Cooked Fish")?.perHour).toBeCloseTo(40);
    });

    it("pays trickery on all loot but without vendor boosts", () => {
        const result = calc("foraging", "Nettle", {
            boosts: { trickeryPotion: true },
            general: { offerTheyCanRefuse: true },
            gathering: { powerForager: 5 },
        });
        // 1.5 nettles at 7 gold: +10% vendor, 25% chance for the plain price
        expect(result.goldPerAction).toBeCloseTo(1.5 * 7 * 1.35);
    });

    it("ignores trickery outside gathering skills", () => {
        const result = calc("farming", "Potato", {
            boosts: { trickeryPotion: true },
        });
        expect(result.goldPerAction).toBeCloseTo(250);
        expect(row(result.materials, "Trickery Potions")).toBeUndefined();
    });

    it("adds coal XP from the lamp, not raised by the consumable", () => {
        const result = calc("mining", "Titanium", {
            boosts: { guardiansTool: true, consumable: "rare" },
            general: { clanHouse: "t6" },
        });
        expect(result.xpPerAction).toBeCloseTo(
            result.item.exp * 1.34 + 24 * 0.2 * 1.3
        );
        const iron = calc("mining", "Iron", { boosts: { guardiansTool: true } });
        expect(iron.xpPerAction).toBeCloseTo(iron.item.exp);
    });

    it("adds planks from the mallet, fewer on Ignis", () => {
        const planks = (item: string) => {
            const result = calc("woodcutting", item, {
                boosts: { guardiansTool: true },
            });
            return row(result.extras, "Planks")!.perHour! / result.actionsPerHour;
        };
        expect(planks("Oak")).toBeCloseTo(0.1);
        expect(planks("Ignis")).toBeCloseTo(0.0333, 3);
        expect(planks("Arcane")).toBeCloseTo(0.0333, 3);
    });

    it("adds the gatherers speed to gathering skills only", () => {
        const speed = (skill: SkillType, item: string) =>
            calc(skill, item, { general: { gatherers: true } }).speedBoost;
        expect(speed("mining", "Iron")).toBe(5);
        expect(speed("farming", "Potato")).toBe(0);
    });
});

describe("farming", () => {
    it("saves seeds with Farming Trickery and leaves speed alone", () => {
        const result = calc("farming", "Potato", {
            gathering: { farmingTrickery: 1 },
        });
        expect(result.speedBoost).toBe(0);
        // The wiki lists 5.55 fruit per seed for tier 1
        expect(
            result.totalItems! / row(result.materials, "Seeds")!.total
        ).toBeCloseTo(5.555, 2);
    });
});

describe("processing", () => {
    it("does not save astronomical or otherworldly ores and bars", () => {
        const smelt = (item: string) =>
            calc("smithing", item, {
                boosts: { forgeryPotion: true, gloves: "skilling" },
                gathering: { smeltingMagic: 3 },
            });
        const titanium = smelt("Titanium Bar");
        expect(row(titanium.extras, "Ores Saved")?.perHour).toBeCloseTo(108);
        expect(titanium.itemsPerHour).toBeCloseTo(120 * 1.05);
        for (const item of ["Astronomical Bar", "Otherworldly Helmet"]) {
            const result = smelt(item);
            expect(result.extras).toEqual([]);
            expect(result.itemsPerHour).toBeCloseTo(result.actionsPerHour);
        }
    });

    it("adds up plank vendor boosts and removes the plank cost", () => {
        const result = calc("carpentry", "Spruce", {
            general: { offerTheyCanRefuse: true },
            gathering: { plankBargain: 3 },
            upgrades: { prestigiousWoodworking: true, lastNegotiation: true },
        });
        expect(result.goldPerAction).toBeCloseTo(35 * 1.25);
        expect(row(result.materials, "Gold Cost")).toBeUndefined();
    });

    it("applies the brewspoon, flax and arrow upgrades", () => {
        const brew = calc("brewing", "Swiftness", {
            boosts: { guardiansTool: true },
        });
        expect(row(brew.materials, "Tomato")!.total).toBeCloseTo(
            brew.actions * 9
        );
        const robe = calc("crafting", "Magical Robe", {
            upgrades: { delicateManufacturing: true },
        });
        expect(row(robe.materials, "Magical Flax")!.total).toBeCloseTo(
            robe.actions * 12
        );
        const plume = calc("crafting", "Mystical Feathery Robe");
        expect(row(plume.materials, "Mystical Feathery Flax")!.total).toBe(
            plume.actions * 6
        );
        // The perk leaves out astronomical and better fabrics
        const astro = calc("crafting", "Astronomical Robe", {
            upgrades: { delicateManufacturing: true },
        });
        expect(row(astro.materials, "Astronomical Flax")!.total).toBe(
            astro.actions * 6
        );
        const arrow = calc("crafting", "Bronze Arrow", {
            upgrades: { arrowCrafter: true },
        });
        expect(arrow.totalItems).toBeCloseTo(arrow.actions * 11);
    });
});

describe("plundering", () => {
    const levels = { agility: 1, woodcutting: 1 };

    it("matches the wiki's 31% at level 1 and adds Group Effort", () => {
        expect(
            calc("plundering", "Small Village", { levels }).successChance
        ).toBeCloseTo(31);
        expect(
            calc("plundering", "Small Village", {
                levels,
                general: { groupEffort: true },
            }).successChance
        ).toBeCloseTo(41);
    });

    it("caps every skill and gives XP for successful plunders only", () => {
        const half = calc("plundering", "Small Village", {
            levels: { agility: 120, woodcutting: 1 },
        });
        expect(half.successChance).toBeCloseTo(30 + 70 * ((1 + 1 / 70) / 2));
        expect(half.xpPerAction).toBeCloseTo(
            (120 * half.successChance!) / 100
        );
    });

    it("uses up the Treasury Key on success only and counts magic", () => {
        const plunder = calc("plundering", "Turkey Treasury", {
            levels: { agility: 120, invocation: 120 },
        });
        expect(plunder.successChance).toBeCloseTo(5 + 95 * ((2 + 1 / 120) / 3));
        expect(row(plunder.materials, "Treasury Key")!.total).toBeCloseTo(
            (plunder.actions * plunder.successChance!) / 100
        );
    });
});

describe("invocation", () => {
    it("adds up relics and gold at archaeological sites", () => {
        const site = calc("invocation", "The First Ascension", {
            boosts: { gloves: "skilling" },
        });
        // The wiki counts 12,484,045 gold in 24 hours without boosts
        expect((86400 / site.secondsPerAction) * 60354).toBeCloseTo(12485302, -4);
        expect(row(site.materials, "Gold Cost")!.total).toBe(
            site.actions * 60354
        );
        expect(row(site.extras, "Shard of First Light")!.total).toBeCloseTo(
            site.actions * 0.03 * 1.05
        );
        expect(site.sellsForGold).toBe(false);
    });

    it("turns gear into XP in rituals", () => {
        const ritual = calc("invocation", "Marked Skull Ritual", {
            boosts: { tool: "t7", t3Scrolls: "4", skillCape: "t4" },
        });
        expect(ritual.instant).toBe(true);
        expect(ritual.xpPerAction).toBeCloseTo(1650);
        expect(row(ritual.materials, "Marked Skull")!.total).toBe(ritual.actions);
        expect(row(ritual.materials, "Ritual Power")!.total).toBe(
            ritual.actions * 20000
        );
    });
});

describe("activity lists", () => {
    it.each(ALL_SKILLS)("has consistent %s entries", (skill) => {
        const items = SKILL_ITEMS_MAP[skill];
        expect(new Set(items.map(({ name }) => name)).size).toBe(items.length);
        items
            .filter(({ seconds }) => seconds > 0)
            .forEach((item) => {
                const { exp, goldValue, seconds } = item;
                expect(Math.abs(exp / seconds - item.expPerSecond)).toBeLessThan(0.1);
                expect(
                    Math.abs(goldValue / seconds - item.goldPerSecond)
                ).toBeLessThan(0.1);
            });
    });

    it("names materials like the game does", () => {
        const names = new Set(getAllItems().map(({ name }) => name));
        const unknown = ALL_SKILLS.flatMap((skill) => SKILL_ITEMS_MAP[skill])
            .flatMap(({ ingredients, relic }) => [
                ...Object.keys(ingredients ?? {}),
                ...(relic ? [relic] : []),
            ])
            .filter((name) => !names.has(name) && name !== "Ritual Power");
        expect(unknown).toEqual([]);
    });
});

describe("chests and gloves", () => {
    const chests = (gloves: SkillBoosts["gloves"]) =>
        calc("agility", "Rock Climbing", { boosts: { gloves } });

    it("raises the chest chance with treasure hunter gloves", () => {
        const base = row(chests("none").extras, "Common Chests")!.perHour!;
        // The wiki's example: 0.139% per action for a level 90 task
        expect(base / 240).toBeCloseTo(0.00139, 5);
        expect(
            row(chests("treasureHunter").extras, "Common Chests")!.perHour
        ).toBeCloseTo(base * 1.5);
    });

    it("swaps chests for boss keys with agility gloves", () => {
        const base = row(chests("none").extras, "Common Chests")!.perHour!;
        const { extras } = chests("agility");
        expect(row(extras, "Common Chests")!.perHour).toBeCloseTo(base * 0.25);
        expect(row(extras, "Boss Keys")!.perHour).toBeGreaterThan(base * 0.75);
    });
});

describe("potions", () => {
    it("stretches potions by 1.375 with both upgrades", () => {
        const potions = (options: Options) =>
            row(
                calc("farming", "Potato", {
                    ...options,
                    boosts: { negotiationPotion: true },
                }).materials,
                "Negotiation Potions"
            )?.total;
        const base = potions({})!;
        const longer = potions({
            general: { potioneering: true },
            upgrades: { responsibleDrinking: true },
        })!;
        expect(base / longer).toBeCloseTo(1.375, 3);
        expect(potions({ upgrades: { lastNegotiation: true } })).toBeUndefined();
    });
});

describe("loading a profile", () => {
    const load = (player: Partial<Player>) =>
        applyPlayer(makeState("farming", "Potato"), {
            username: "test",
            skillExperiences: {},
            upgrades: {},
            ...player,
        } as Player);

    it("does not read inventory space as a house", () => {
        const spacious = { keepItSpacious: 50 } as Player["upgrades"];
        expect(load({ upgrades: spacious }).generalBuffs.personalHouse).toBe(
            "none"
        );
        const housing = { ...spacious, housing: 3 };
        expect(load({ upgrades: housing }).generalBuffs.personalHouse).toBe(
            "t3"
        );
    });

    it("reads clan house and upgrades, and clears them for the next player", () => {
        const loaded = load({
            clan: { serializedUpgrades: "[21,19,20,23,120]", houseId: 5 },
        });
        expect(loaded.generalBuffs).toMatchObject({
            clanHouse: "t6",
            offerTheyCanRefuse: true,
            gatherers: true,
            groupEffort: true,
            potioneering: false,
        });
        const next = applyPlayer(loaded, {
            skillExperiences: {},
            upgrades: { valuedClanMember: 1 },
        } as unknown as Player);
        expect(next.generalBuffs).toMatchObject({
            clanHouse: "none",
            offerTheyCanRefuse: false,
            gatherers: false,
        });
        expect(parseClanUpgradeIds([20]).has(20)).toBe(true);
    });

    it("uses the scroll boosts from the profile", () => {
        expect(scrollsFromBoost(20)?.t3Scrolls).toBe("4");
        expect(scrollsFromBoost(9.5)).toEqual({
            t1Scrolls: "1",
            t2Scrolls: "1",
            t3Scrolls: "1",
        });
        const state = load({ enchantmentBoosts: { farming: 12 } });
        expect(state.skillBoosts.farming.t2Scrolls).toBe("4");
        expect(state.skillBoosts.mining.t3Scrolls).toBe("0");
    });
});

it("expects the best tool for the level, but not an Otherworldly one", () => {
    const toolAt = (level: number, skill: SkillType = "mining") =>
        buildSkillBoosts({
            skillExperiences: { [skill]: XP_TABLE[level] },
        } as unknown as Player)[skill].tool;
    expect(
        [9, 10, 20, 30, 45, 59, 60, 79, 80, 100, 120].map((level) =>
            toolAt(level)
        )
    ).toEqual([
        "none", "t1", "t2", "t3", "t4", "t4", "t5", "t5", "t6", "t6", "t6",
    ]);
    expect(toolAt(120, "enchanting")).toBe("none");
});
