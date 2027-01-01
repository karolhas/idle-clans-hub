import type {
  CombatGear,
  CombatSetup,
  EnchantableSkill,
  GearSlot,
  Loadout,
} from "@/types/combat.types";
import combatGearData from "@/utils/gamedata/combat-gear.json";

/** Boost of one enchanted piece of jewellery by scroll tier. */
const SCROLL_PERCENT = [0, 1.5, 3, 5];

const ENCHANTABLE_SKILLS: EnchantableSkill[] = [
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "exterminating",
];

export const COMBAT_GEAR = combatGearData as unknown as CombatGear[];

const gearById = new Map(COMBAT_GEAR.map((gear) => [gear.id, gear]));

/** Undefined for items that do nothing in a fight, such as skilling gear. */
export const getGear = (id: number | undefined) =>
  id === undefined ? undefined : gearById.get(id);

const JEWELLERY_SLOTS: GearSlot[] = ["earrings", "amulet", "jewellery", "bracelet"];

/** Boosts of the worn jewellery when every combat scroll was used on it. */
export function getFullEnchantments(
  loadout: Loadout
): CombatSetup["enchantments"] {
  const percent = JEWELLERY_SLOTS.reduce(
    (sum, slot) => sum + SCROLL_PERCENT[getGear(loadout[slot])?.scroll ?? 0],
    0
  );
  return Object.fromEntries(ENCHANTABLE_SKILLS.map((skill) => [skill, percent]));
}
