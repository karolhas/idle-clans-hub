import type { ItemCategory } from "@/utils/gamedata/items";

/** In the order of the filter. */
export const ITEM_CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: "weapons", label: "Weapons & ammunition" },
  { value: "armour", label: "Armour & accessories" },
  { value: "jewellery", label: "Jewellery" },
  { value: "tools", label: "Tools" },
  { value: "food", label: "Fish, meat & food" },
  { value: "potions", label: "Potions" },
  { value: "scrolls", label: "Enchantment scrolls" },
  { value: "boosts", label: "Skilling boosts" },
  { value: "ores", label: "Ores, bars & gems" },
  { value: "wood", label: "Logs & planks" },
  { value: "plants", label: "Plants & seeds" },
  { value: "materials", label: "Other materials" },
  { value: "tokens", label: "Tokens" },
  { value: "other", label: "Books & other" },
];

export const getCategoryLabel = (category?: ItemCategory): string | undefined =>
  ITEM_CATEGORIES.find(({ value }) => value === category)?.label;
