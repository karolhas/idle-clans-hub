import type { PvmStats } from "@/types/pvm.types";
import { getBoss } from "./bossData";
import { getDropItemId } from "./dropItems";
import { formatBossName } from "./formatters/bossNameFormatter";

/** The six bosses that share the drop of a Godlike gemstone. */
const VALLEY_BOSSES = [
  "Griffin",
  "Devil",
  "Hades",
  "Zeus",
  "Medusa",
  "Chimera",
] as const satisfies (keyof PvmStats)[];
/** Raids are left out: it is not known how many drops one clear can give. */
const OTHER_BOSSES = [
  "OtherworldlyGolem",
  "SkeletonWarrior",
  "MalignantSpider",
  "Sobek",
  "Kronos",
] as const satisfies (keyof PvmStats)[];

export const GEMSTONE_ID = getDropItemId("Godlike gemstone")!;
const MAX_RARE_PERCENT = 1;

export interface BossDrop {
  itemId: number;
  bossName: string;
  kills: number;
  /** Chance for each kill, from 0 to 1. */
  chance: number;
}

const getRareDropsOf = (stats: PvmStats, boss: keyof PvmStats): BossDrop[] => {
  const bossName = formatBossName(boss);
  return (getBoss(bossName)?.drops ?? [])
    .map(({ item, chance }) => ({
      itemId: getDropItemId(item)!,
      bossName,
      kills: stats[boss] ?? 0,
      chance: parseFloat(chance) / 100,
    }))
    .filter(({ chance }) => chance <= MAX_RARE_PERCENT / 100);
};

export function getPlayerDrops(stats: PvmStats) {
  const valley = VALLEY_BOSSES.flatMap((boss) => getRareDropsOf(stats, boss));
  const gemstones = valley.filter(({ itemId }) => itemId === GEMSTONE_ID);

  return {
    gemstones: {
      kills: gemstones.reduce((total, { kills }) => total + kills, 0),
      // The same for every boss, which a test checks
      chance: gemstones[0].chance,
    },
    drops: [
      ...valley.filter(({ itemId }) => itemId !== GEMSTONE_ID),
      ...OTHER_BOSSES.flatMap((boss) => getRareDropsOf(stats, boss)),
    ],
  };
}
