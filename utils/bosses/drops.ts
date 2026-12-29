import type { Drop } from "./bossData";

// Items whose picture has a different name than the item
const IMAGE_NAMES: Record<string, string> = {
  godly_page: "boss_page_piece_godly",
  stone_page: "boss_page_piece_stone",
  mountain_page: "boss_page_piece_mountain",
  underworld_page: "boss_page_piece_underworld",
  mutated_page: "boss_page_piece_mutated",
  burning_page: "boss_page_piece_burning",
  dragon_fruit_seed: "dragonfruit_seed",
  dragon_fruit: "dragonfruit",
  rare_treasure_chest: "rare_chest",
  sobeks_talisman: "sobek_upgrade_item",
  guardians_brewing_spoon: "guardians_brewspoon",
  citadels_woodworking_tips: "citadel_woodworking_tips",
  "eagleclaw_battle-axe": "eagleclaw_battle_axe",
  mountain_key: "griffin_key",
  burning_key: "devil_key",
  underworld_key: "hades_key",
  godly_key: "zeus_key",
  stone_key: "medusa_key",
  mutated_key: "chimera_key",
  bloodmoon_gem: "bloodmoon_helmet_upgrade",
  lil_eclipse: "pet_bloodmoon",
  lunar_belt: "belt_of_the_moon",
  bloodmoon_bait_jar: "bloodmoon_bait_fishing",
};

export function getDropImagePath(itemName: string): string {
  const name = itemName.toLowerCase().replace(/'/g, "").replace(/\s+/g, "_");
  return `/gameimages/${IMAGE_NAMES[name] ?? name}.png`;
}

// Bosses and raids that show their whole drop list at once
const SHOW_ALL = new Set([
  "kronos",
  "sobek",
  "otherworldly_golem",
  "skeleton_warrior",
  "malignant_spider",
  "bloodmoon_massacre",
]);

// The only drops shown at first, when these are not simply the top ones
const MAIN_DROPS: Record<string, string[]> = {
  mesines: [
    "Otherworldly ore",
    "Papaya seed",
    "Dragon fruit seed",
    "Papaya",
    "Dragon fruit",
  ],
  guardians_of_the_citadel: [
    "Guardian's lamp",
    "Guardian's brewing spoon",
    "Guardian's trowel",
    "Guardian's mallet",
    "Guardian's chisel",
    "Citadel's woodworking tips",
    "Grouping techniques",
  ],
};

/** Name of the collapsed group a drop belongs to, or null when always shown. */
function getDropGroup(source: string, drop: Drop, index: number) {
  if (SHOW_ALL.has(source)) return null;

  if (source === "reckoning_of_the_gods") {
    const chance = parseFloat(drop.chance);
    if (chance < 0.2) return null;
    if (chance <= 0.25) return "Rare Drops (0.2%-0.25%)";
    return chance <= 2 ? "Uncommon Drops (0.5%-2%)" : "Common Drops (>2%)";
  }

  const isMain = MAIN_DROPS[source]
    ? MAIN_DROPS[source].includes(drop.item)
    : index < 4 || drop.item.toLowerCase().includes("page");
  return isMain ? null : "Other Drops";
}

export function groupDrops(source: string, drops: Drop[]) {
  const shown: Drop[] = [];
  const collapsed: Record<string, Drop[]> = {};

  drops.forEach((drop, index) => {
    const group = getDropGroup(source, drop, index);
    if (group === null) shown.push(drop);
    else (collapsed[group] ??= []).push(drop);
  });

  return { shown, collapsed };
}
