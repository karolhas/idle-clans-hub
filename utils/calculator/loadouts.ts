import type { SkillType } from "@/types/calculator.types";
import type {
  CombatPotions,
  EnchantableSkill,
  GearSlot,
  Loadout,
} from "@/types/combat.types";
import { equipmentNames } from "@/utils/equipmentHelper";
import { getBeltTool } from "@/utils/gamedata/skillingGear";
import { ALL_SKILLS } from "./playerState";

export const MAX_LOADOUT_NAME = 30;

export const NO_POTIONS: CombatPotions = {
  swiftness: false,
  resurrection: false,
  purePower: false,
  greatSight: false,
  darkMagic: false,
  ancientKnowledge: false,
};

const ENCHANTABLE_SKILLS: (EnchantableSkill | SkillType)[] = [
  ...ALL_SKILLS,
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "exterminating",
];

type Enchantments = Partial<Record<EnchantableSkill | SkillType, number>>;

/** A named set of gear. Names are unique, without regard to case. */
export interface SavedLoadout {
  name: string;
  gear: Loadout;
  /** Tool in the inventory, used thanks to the toolbelt. It gives no combat stats. */
  tool?: number;
  potions: CombatPotions;
  /** Boosts are copied from the profile, which later shows other jewellery. */
  enchantments: "none" | "full" | Enchantments;
}

export interface SavedLoadouts {
  list: SavedLoadout[];
  /** Names of the loadouts in use, by getPlayerKey or getSkillKey. */
  active: Record<string, string>;
}

export const NO_LOADOUTS: SavedLoadouts = { list: [], active: {} };

/** The player key without a loaded profile is an empty text. */
export const getPlayerKey = (username = "") => username.toLowerCase();

/** Loadout that the player uses for a skill in the XP calculator. */
export const getSkillKey = (username: string, skill: SkillType) =>
  `${getPlayerKey(username)}/${skill}`;

/** Loadout that is open in the profile; it is not in use because of that. */
export const getEditorKey = (username: string) =>
  `${getPlayerKey(username)}/editor`;

const isSameName = (a: string, b: string) =>
  a.toLowerCase() === b.toLowerCase();

export const findLoadout = (list: SavedLoadout[], name: string | undefined) =>
  name === undefined
    ? undefined
    : list.find((loadout) => isSameName(loadout.name, name));

/** Keeps the boosts of all skills, so that the XP calculator can use them. */
export const copyEnchantments = (
  boosts: unknown
): SavedLoadout["enchantments"] => {
  const values = (boosts ?? {}) as Record<string, unknown>;
  const used = ENCHANTABLE_SKILLS.flatMap((skill) => {
    const value = values[skill];
    return typeof value === "number" && Number.isFinite(value) && value >= 0
      ? [[skill, value] as const]
      : [];
  });
  return used.some(([, value]) => value > 0) ? Object.fromEntries(used) : "none";
};

const parseLoadout = (value: unknown): SavedLoadout[] => {
  const saved = value as Partial<SavedLoadout> | null;
  if (typeof saved?.name !== "string" || !saved.name) return [];
  const gear = Object.entries(saved.gear ?? {}).filter(
    ([slot, id]) => slot in equipmentNames && Number.isInteger(id)
  ) as [GearSlot, number][];
  const potions = Object.fromEntries(
    Object.keys(NO_POTIONS).map((key) => [
      key,
      saved.potions?.[key as keyof CombatPotions] === true,
    ])
  ) as unknown as CombatPotions;
  return [
    {
      name: saved.name,
      gear: Object.fromEntries(gear),
      ...(getBeltTool(saved.tool) && { tool: saved.tool }),
      potions,
      enchantments:
        saved.enchantments === "full"
          ? "full"
          : copyEnchantments(saved.enchantments),
    },
  ];
};

export const parseLoadouts = (saved: string): SavedLoadouts => {
  const data = JSON.parse(saved);
  const list: SavedLoadout[] = Array.isArray(data?.list)
    ? data.list.flatMap(parseLoadout)
    : [];
  const active = Object.entries(data?.active ?? {}).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === "string" && Boolean(findLoadout(list, entry[1]))
  );
  return { list, active: Object.fromEntries(active) };
};

/** Without a name the key goes back to the gear from the profile. */
export const activateLoadout = (
  { list, active }: SavedLoadouts,
  key: string,
  name: string | undefined
): SavedLoadouts => {
  const next = { ...active };
  if (name === undefined) delete next[key];
  else next[key] = name;
  return { list, active: next };
};

/** Adds the loadout, or replaces the one called oldName. */
export const putLoadout = (
  { list, active }: SavedLoadouts,
  loadout: SavedLoadout,
  oldName?: string
): SavedLoadouts => {
  const replaced = findLoadout(list, oldName);
  if (!replaced) return { list: [...list, loadout], active };
  return {
    list: list.map((entry) => (entry === replaced ? loadout : entry)),
    active: Object.fromEntries(
      Object.entries(active).map(([player, name]) => [
        player,
        isSameName(name, replaced.name) ? loadout.name : name,
      ])
    ),
  };
};

export const removeLoadout = (
  { list, active }: SavedLoadouts,
  name: string
): SavedLoadouts => ({
  list: list.filter((loadout) => !isSameName(loadout.name, name)),
  active: Object.fromEntries(
    Object.entries(active).filter(([, used]) => !isSameName(used, name))
  ),
});

/** The suggested name, with a number when it is taken. */
export const getFreeName = (list: SavedLoadout[], suggestion: string) => {
  const base = suggestion.slice(0, MAX_LOADOUT_NAME - 4).trim();
  let name = base;
  for (let number = 2; findLoadout(list, name); number++) {
    name = `${base} ${number}`;
  }
  return name;
};
