import { getItem } from "@/utils/gamedata/items";

// The order of GameItem.stats
const STAT_KEYS = [
  "strength",
  "accuracy",
  "defence",
  "archeryStrength",
  "archeryAccuracy",
  "archeryDefence",
  "magicStrength",
  "magicAccuracy",
  "magicDefence",
] as const;

export type ItemStats = Record<(typeof STAT_KEYS)[number], number>;

/** Combined bonuses of all the given items. */
export function sumItemStats(
  itemIds: (number | string | null | undefined)[],
): ItemStats {
  const items = itemIds.map(getItem);
  return Object.fromEntries(
    STAT_KEYS.map((key, index) => [
      key,
      items.reduce((sum, item) => sum + (item?.stats?.[index] ?? 0), 0),
    ]),
  ) as ItemStats;
}
