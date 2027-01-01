import type { Gloves, SkillType } from "@/types/calculator.types";
import type { GearSlot } from "@/types/combat.types";
import { getAllItems, getItem } from "./items";

/** Tools by the tier of the toolbelt upgrade that lets them stay in the inventory. */
const TOOLBELT_TIERS: [string, SkillType][][] = [
  [["hatchet", "woodcutting"], ["fishing_rod", "fishing"]],
  [["pickaxe", "mining"], ["hammer", "smithing"]],
  [["cooking_pan", "cooking"], ["crafting_needle", "crafting"]],
  [["jumping_rope", "agility"], ["lockpicks", "plundering"]],
  [["secateurs", "foraging"], ["rake", "farming"]],
  [["philosopher_stone", "brewing"], ["saw", "carpentry"]],
  [["brush", "invocation"]],
];
export const MAX_TOOLBELT_TIER = TOOLBELT_TIERS.length;

/** Prefixes of the tools, with the tool tiers of the XP calculator. */
const TOOL_TIERS: Record<string, string> = {
  normal: "normal",
  refined: "t1",
  great: "t2",
  elite: "t3",
  superior: "t4",
  outstanding: "t5",
  godlike: "t6",
  otherworldly: "t7",
};

/** Levels that the game asks for, the same in every skill. */
export const TOOL_LEVELS: Record<string, number> = {
  normal: 0,
  t1: 10,
  t2: 20,
  t3: 30,
  t4: 45,
  t5: 60,
  t6: 80,
  t7: 100,
};

const GUARDIANS_TOOL_KEYS: Partial<Record<SkillType, string>> = {
  mining: "guardians_lamp",
  brewing: "guardians_brewspoon",
  farming: "guardians_trowel",
  woodcutting: "guardians_mallet",
  crafting: "guardians_chisel",
};

const OUTFITS: Partial<Record<SkillType, Partial<Record<GearSlot, string>>>> = {
  woodcutting: {
    head: "lumberjacks_hat",
    body: "lumberjacks_shirt",
    legs: "lumberjacks_pants",
  },
  mining: { head: "miners_helmet", body: "miners_jacket", legs: "miners_pants" },
  fishing: {
    head: "fishermans_hat",
    body: "fishermans_jacket",
    legs: "fishermans_pants",
  },
  foraging: {
    head: "foragers_hat",
    body: "foragers_jacket",
    legs: "foragers_shorts",
  },
  crafting: {
    head: "wolf_fur_hat",
    body: "wolf_fur_jacket",
    legs: "wolf_fur_pants",
    boots: "artisans_boots",
  },
  plundering: {
    head: "ghostly_hood",
    body: "ghostly_top",
    legs: "ghostly_pants",
  },
  agility: {
    head: "feather_hat",
    body: "feather_jacket",
    legs: "feather_pants",
  },
  cooking: {
    head: "cooking_hat",
    body: "cooking_jacket",
    legs: "cooking_pants",
  },
  brewing: {
    head: "brewers_hat",
    body: "brewers_apron",
    legs: "brewers_trousers",
  },
};

const GLOVES_KEY = /^(\w+)_gloves$/;
const GLOVES_SKILLS: SkillType[] = [
  "crafting",
  "woodcutting",
  "carpentry",
  "fishing",
  "cooking",
  "mining",
  "smithing",
  "foraging",
  "farming",
  "agility",
  "plundering",
  "brewing",
  "invocation",
];

export interface BeltTool {
  id: number;
  name: string;
  skill: SkillType;
  /** As in the tool lists of the XP calculator. */
  toolTier: string;
  toolbeltTier: number;
}

export const BELT_TOOLS: BeltTool[] = getAllItems().flatMap(
  ({ id, key, name }) => {
    const [, prefix, kind] = key.match(/^([a-z]+)_(\w+)$/) ?? [];
    const toolTier = TOOL_TIERS[prefix];
    if (!toolTier) return [];
    return TOOLBELT_TIERS.flatMap((tools, index) =>
      tools
        .filter(([tool]) => tool === kind)
        .map(([, skill]) => ({
          id,
          name,
          skill,
          toolTier,
          toolbeltTier: index + 1,
        }))
    );
  }
);

const beltToolsById = new Map(BELT_TOOLS.map((tool) => [tool.id, tool]));

/**
 * Tiers that the level says something about: Normal tools need no level, and
 * Otherworldly ones cost too much to expect them.
 */
const EXPECTED_TIERS = Object.keys(TOOL_LEVELS)
  .filter((tier) => tier !== "normal" && tier !== "t7")
  .reverse();

/** Players usually own the best tool that their level allows, up to Godlike. */
export const getExpectedTool = (skill: SkillType, level: number): string =>
  EXPECTED_TIERS.find(
    (tier) =>
      level >= TOOL_LEVELS[tier] &&
      BELT_TOOLS.some((tool) => tool.skill === skill && tool.toolTier === tier)
  ) ?? "none";

export const getBeltTool = (id: number | undefined) =>
  id === undefined ? undefined : beltToolsById.get(id);

/** Clothes and gloves that only help in skills, by their slot. */
export const SKILLING_CLOTHES: { id: number; slot: GearSlot }[] = (() => {
  const slots = new Map<string, GearSlot>(
    Object.values(OUTFITS).flatMap((outfit) =>
      Object.entries(outfit).map(
        ([slot, key]) => [key, slot as GearSlot] as const
      )
    )
  );
  GLOVES_SKILLS.forEach((skill) => slots.set(`${skill}_gloves`, "gloves"));
  return getAllItems().flatMap(({ id, key }) => {
    const slot = slots.get(key);
    return slot ? [{ id, slot }] : [];
  });
})();

export const isGuardiansToolOf = (skill: SkillType, id: number | undefined) =>
  id !== undefined && getItem(id)?.key === GUARDIANS_TOOL_KEYS[skill];

export const countOutfitPieces = (
  skill: SkillType,
  gear: Partial<Record<GearSlot, number>>
) =>
  Object.entries(OUTFITS[skill] ?? {}).filter(
    ([slot, key]) => getItem(gear[slot as GearSlot])?.key === key
  ).length;

/** What the gloves do in the skill. */
export function getGlovesEffect(
  skill: SkillType,
  id: number | undefined
): Gloves {
  const gloves = getItem(id)?.key.match(GLOVES_KEY)?.[1];
  if (gloves === "agility") return "agility";
  if (gloves === "treasure_hunter") {
    return skill === "agility" ? "treasureHunter" : "none";
  }
  return gloves === skill ? "skilling" : "none";
}
