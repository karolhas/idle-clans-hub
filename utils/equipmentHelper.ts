import type { GameItem } from "@/utils/gamedata/items";

export const equipmentNames: { [key: string]: string } = {
  ammunition: "Arrow",
  earrings: "Earring",
  amulet: "Amulet",
  jewellery: "Ring",
  bracelet: "Bracelet",
  pet: "Pet",
  rightHand: "Right Hand",
  gloves: "Gloves",
  head: "Helmet",
  body: "Chestplate",
  legs: "Legs",
  cape: "Cape",
  leftHand: "Left Hand",
  belt: "Belt",
  boots: "Boots",
};

const ENCHANTED_SUFFIX = /_enchanted$/;

export const isEnchanted = (item: GameItem): boolean =>
  ENCHANTED_SUFFIX.test(item.key);

/** Enchanted jewellery shares its icon with the plain version. */
export const getItemImage = (item: GameItem): string =>
  `/gameimages/${item.key.replace(ENCHANTED_SUFFIX, "")}.png`;

/** The name to look up on the wiki. */
export const getItemWikiName = (item: GameItem): string => {
  // Enchanted jewellery has no pages of its own
  if (isEnchanted(item)) return "Enchanting";
  // All tiers of a combat pet are on one page
  if (item.key.startsWith("pet_")) return item.name.replace(/ \(Tier \d+\)/, "");
  return item.name;
};
