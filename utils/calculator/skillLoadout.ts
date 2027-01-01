import type { SkillBoosts, SkillType } from "@/types/calculator.types";
import {
  countOutfitPieces,
  getBeltTool,
  getGlovesEffect,
  isGuardiansToolOf,
} from "@/utils/gamedata/skillingGear";
import { getItem } from "@/utils/gamedata/items";
import { getFullEnchantments } from "./combatGear";
import type { SavedLoadout } from "./loadouts";
import { scrollsFromBoost } from "./playerState";

const NO_SCROLLS = { t1Scrolls: "0", t2Scrolls: "0", t3Scrolls: "0" };
const CAPE_KEY = /^(\w+)_cape_tier_(\d)$/;

function getCapeTier(skill: SkillType, id: number | undefined): string {
  const [, cape, tier] = getItem(id)?.key.match(CAPE_KEY) ?? [];
  // The completionist cape counts as the cape of every skill
  return cape === skill || cape === "completionist" ? `t${tier}` : "none";
}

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
