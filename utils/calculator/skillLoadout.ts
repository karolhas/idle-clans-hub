import type { SkillBoosts, SkillType } from "@/types/calculator.types";
import type { Player } from "@/types/player.types";
import {
  countOutfitPieces,
  getBeltTool,
  getGlovesEffect,
  isGuardiansToolOf,
  TOOL_LEVELS,
} from "@/utils/gamedata/skillingGear";
import { getItem } from "@/utils/gamedata/items";
import { getFullEnchantments } from "./combatGear";
import { copyEnchantments, NO_POTIONS, type SavedLoadout } from "./loadouts";
import { scrollsFromBoost } from "./playerState";

const NO_SCROLLS = { t1Scrolls: "0", t2Scrolls: "0", t3Scrolls: "0" };
const CAPE_KEY = /^(\w+)_cape_tier_(\d)$/;

function getCapeTier(skill: SkillType, id: number | undefined): string {
  const [, cape, tier] = getItem(id)?.key.match(CAPE_KEY) ?? [];
  // The completionist cape counts as the cape of every skill
  return cape === skill || cape === "completionist" ? `t${tier}` : "none";
}

/** Level for each tier of skill capes. */
const CAPE_LEVELS = [90, 100, 110, 120];

/** The best cape that the level allows. */
export const getCapeForLevel = (level: number): string => {
  const tier = CAPE_LEVELS.filter((required) => level >= required).length;
  return tier > 0 ? `t${tier}` : "none";
};

/** Scrolls on the jewellery; empty when the loadout does not know them. */
function getScrolls(
  skill: SkillType,
  { gear, enchantments }: SavedLoadout
): Partial<SkillBoosts> {
  if (enchantments === "none") return NO_SCROLLS;
  const boost =
    enchantments === "full"
      ? // Every skill gets the same boost when all scrolls are used
        getFullEnchantments(gear).attack
      : enchantments[skill];
  return boost === undefined ? {} : (scrollsFromBoost(boost) ?? {});
}

/** The boosts that a loadout can replace. */
export const getGearBoosts = ({
  tool,
  guardiansTool,
  outfitPieces,
  skillCape,
  gloves,
  t1Scrolls,
  t2Scrolls,
  t3Scrolls,
}: SkillBoosts): Partial<SkillBoosts> => ({
  tool,
  guardiansTool,
  outfitPieces,
  skillCape,
  gloves,
  t1Scrolls,
  t2Scrolls,
  t3Scrolls,
});

/** What a loadout changes in the XP calculator. */
export function getLoadoutBoosts(
  loadout: SavedLoadout,
  skill: SkillType
): Partial<SkillBoosts> {
  const { gear, tool } = loadout;
  const used = [gear.rightHand, tool]
    .map(getBeltTool)
    .find((option) => option?.skill === skill);
  return {
    tool: used?.toolTier ?? "none",
    guardiansTool: isGuardiansToolOf(skill, gear.rightHand),
    outfitPieces: countOutfitPieces(skill, gear),
    skillCape: getCapeTier(skill, gear.cape),
    gloves: getGlovesEffect(skill, gear.gloves),
    ...getScrolls(skill, loadout),
  };
}

/** A set of gear that the player has: a loadout, or without a name the worn one. */
export interface OwnedGear {
  loadout?: string;
  boosts: Partial<SkillBoosts>;
}

/** Boosts of a set; null when the player's level is too low to use it. */
function getOwnedBoosts(
  loadout: SavedLoadout,
  skill: SkillType,
  level: number
): Partial<SkillBoosts> | null {
  const { tool, ...boosts } = getLoadoutBoosts(loadout, skill);
  // "none" is the lowest and the tiers sort by name
  if ((boosts.skillCape ?? "none") > getCapeForLevel(level)) return null;
  // The toolbelt may hold a tool that the set does not show
  if (!tool || tool === "none") return boosts;
  return level >= TOOL_LEVELS[tool] ? { ...boosts, tool } : null;
}

/** The worn gear first, then the loadouts that work differently in the skill. */
export function getOwnedGear(
  player: Player,
  loadouts: SavedLoadout[],
  skill: SkillType,
  level: number
): OwnedGear[] {
  const worn: SavedLoadout = {
    name: "",
    gear: player.equipment ?? {},
    potions: NO_POTIONS,
    enchantments: copyEnchantments(player.enchantmentBoosts),
  };
  const sets = new Map<string, OwnedGear>();
  [worn, ...loadouts].forEach((set) => {
    const boosts = getOwnedBoosts(set, skill, level);
    const key = JSON.stringify(boosts);
    if (!boosts || sets.has(key)) return;
    sets.set(key, { boosts, ...(set !== worn && { loadout: set.name }) });
  });
  return [...sets.values()];
}
