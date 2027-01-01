import type { CombatResult } from "@/utils/calculator/combatCalculator";
import type { SavedLoadout } from "@/utils/calculator/loadouts";
import { NO_POTIONS } from "@/utils/calculator/loadouts";
import { getLoadoutBoosts } from "@/utils/calculator/skillLoadout";
import {
  getGoalProgress,
  getGoalXpPerHour,
  getSkillXpPerHour,
  getStartXp,
  getTrainingShares,
} from "@/utils/calculator/training";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import { getAllItems } from "@/utils/gamedata/items";
import {
  BELT_TOOLS,
  SKILLING_CLOTHES,
} from "@/utils/gamedata/skillingGear";

const itemId = (key: string) =>
  getAllItems().find((item) => item.key === key)!.id;
const result = {
  xpPerHour: 1200,
  healthXpPerHour: 300,
  exterminatingXpPerHour: 0,
  killsPerHour: 10,
} as CombatResult;

describe("training styles", () => {
  it("gives all XP to one skill or splits it as the Mixed style", () => {
    const focused = { skill: "strength", mixed: false } as const;
    const mixed = { skill: "strength", mixed: true } as const;
    expect(getTrainingShares("melee", focused)).toEqual({ strength: 1 });
    expect(getSkillXpPerHour(result, "melee", mixed)).toEqual({
      attack: 400,
      strength: 400,
      defence: 400,
      health: 300,
    });
    expect(
      getTrainingShares("archery", { skill: "archery", mixed: true })
    ).toEqual({ archery: 0.5, defence: 0.5 });
  });

  it("knows what a weapon can't train", () => {
    const defence = { skill: "defence", mixed: false } as const;
    expect(getGoalXpPerHour(result, "melee", defence)).toBe(1200);
    // Bows and staves have no Defensive style
    expect(getGoalXpPerHour(result, "archery", defence)).toBe(0);
    expect(
      getGoalXpPerHour(result, "archery", { ...defence, mixed: true })
    ).toBe(600);
    expect(
      getGoalXpPerHour(result, "magic", { skill: "strength", mixed: true })
    ).toBe(0);
  });

  it("counts the time to a level and the XP of the other skills", () => {
    const xp = getXpForLevel(119);
    const start = {
      attack: xp,
      strength: xp,
      defence: getXpForLevel(50),
      archery: 0,
      magic: 0,
      health: xp,
      exterminating: 0,
    };
    const perHour = getSkillXpPerHour(result, "melee", {
      skill: "strength",
      mixed: true,
    });
    const progress = getGoalProgress("strength", 120, start, perHour, 10)!;
    const needed = getXpForLevel(120) - xp;
    expect(progress.hours).toBeCloseTo(needed / 400);
    expect(progress.kills).toBeCloseTo((needed / 400) * 10);
    const skill = (name: string) =>
      progress.skills.find((entry) => entry.skill === name)!;
    expect(skill("strength")).toMatchObject({ from: 119, to: 120 });
    expect(skill("defence").gained).toBeCloseTo(needed);
    expect(skill("defence").to).toBeGreaterThan(50);
    expect(skill("health").gained).toBeCloseTo(needed * 0.75);
    expect(getGoalProgress("magic", 2, start, perHour, 10)).toBeUndefined();
  });

  it("starts from the profile's XP unless another level was typed", () => {
    const xp = getXpForLevel(80) + 5;
    expect(getStartXp(xp, 80)).toBe(xp);
    expect(getStartXp(xp, 90)).toBe(getXpForLevel(90));
  });
});

describe("skilling gear", () => {
  it("finds every tool, outfit and pair of gloves in the game data", () => {
    // 13 kinds of tools in 8 tiers; 9 outfits, one with boots; 13 gloves
    expect(BELT_TOOLS).toHaveLength(13 * 8);
    expect(SKILLING_CLOTHES).toHaveLength(9 * 3 + 1 + 13);
  });

  const miner: SavedLoadout = {
    name: "Mining",
    gear: {
      rightHand: itemId("guardians_lamp"),
      head: itemId("miners_helmet"),
      body: itemId("miners_jacket"),
      cape: itemId("mining_cape_tier_3"),
      gloves: itemId("mining_gloves"),
    },
    tool: itemId("godlike_pickaxe"),
    potions: NO_POTIONS,
    enchantments: { mining: 20, attack: 20 },
  };

  it("uses the lamp in the hand and the pickaxe from the inventory", () => {
    expect(getLoadoutBoosts(miner, "mining")).toEqual({
      tool: "t6",
      guardiansTool: true,
      outfitPieces: 2,
      skillCape: "t3",
      gloves: "skilling",
      t3Scrolls: "4",
      t2Scrolls: "0",
      t1Scrolls: "0",
    });
  });

  it("gives nothing for the gear of another skill", () => {
    expect(
      getLoadoutBoosts({ ...miner, enchantments: "none" }, "plundering")
    ).toEqual({
      tool: "none",
      guardiansTool: false,
      outfitPieces: 0,
      skillCape: "none",
      gloves: "none",
      t3Scrolls: "0",
      t2Scrolls: "0",
      t1Scrolls: "0",
    });
  });

  it("keeps the profile's scrolls when the loadout does not know them", () => {
    const boosts = getLoadoutBoosts(
      { ...miner, enchantments: { attack: 20 } },
      "mining"
    );
    expect(boosts).not.toHaveProperty("t3Scrolls");
  });
});
