import type { Tier } from "@/utils/player/prestige";

/** All shares and chances here are from 0 to 1. */
const MOST_PLAYERS = 0.8;
/** Below this many expected drops, having none says nothing about luck. */
const MIN_EXPECTED = 0.5;

/** Chance of at least one drop after this many kills. */
export const getChanceOfAny = (kills: number, chance: number): number =>
  1 - (1 - chance) ** kills;

/** Kills after which the chance of at least one drop reaches the target. */
export const getKillsForChance = (chance: number, target: number): number =>
  chance >= 1 ? 1 : Math.ceil(Math.log(1 - target) / Math.log(1 - chance));

/** How many of a drop players with the same kills have: share of each number. */
export function getDistribution(kills: number, chance: number): number[] {
  const expected = kills * chance;
  const max = Math.min(kills, Math.ceil(expected + 10 * Math.sqrt(expected) + 10));
  const shares: number[] = [];
  // Logarithms, because the share of players without any drop gets too small
  let log = kills * Math.log1p(-chance);
  for (let count = 0; count <= max; count++) {
    if (count > 0) {
      log += Math.log(((kills - count + 1) * chance) / (count * (1 - chance)));
    }
    shares.push(Math.exp(log));
  }
  return shares;
}

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

/** Lowest and highest number of drops that most players have. */
export function getUsualRange(distribution: number[]): [number, number] {
  const tail = (1 - MOST_PLAYERS) / 2;
  const reach = (share: number) => {
    let total = 0;
    const index = distribution.findIndex((value) => (total += value) > share);
    return index < 0 ? distribution.length - 1 : index;
  };
  return [reach(tail), reach(1 - tail)];
}

const LUCK_TIERS: { upTo: number; tier: Tier }[] = [
  { upTo: 0.01, tier: "red" },
  { upTo: 0.05, tier: "orange" },
  { upTo: 0.1, tier: "purple" },
  { upTo: 0.25, tier: "blue" },
];

export interface Luck {
  title: string;
  /** Only luck above average has a colour. */
  tier: Tier;
  isLucky: boolean;
  /** Share with more drops for bad luck, with at least as many for good. */
  share: number;
}

/** Null when there are too few kills to tell. */
export function getLuck(
  kills: number,
  chance: number,
  count: number
): Luck | null {
  const expected = kills * chance;
  if (kills === 0 || (count === 0 && expected < MIN_EXPECTED)) return null;

  const distribution = getDistribution(kills, chance);
  const fewer = sum(distribution.slice(0, count));
  if (count < expected) {
    const share = Math.max(0, 1 - fewer - distribution[count]);
    const title =
      share > 0.9 ? "Very unlucky" : share > 0.6 ? "Unlucky" : "Average";
    return { title, tier: "none", isLucky: false, share };
  }
  const share = Math.max(0, 1 - fewer);
  return {
    title: share <= 0.05 ? "Very lucky" : share <= 0.4 ? "Lucky" : "Average",
    tier: LUCK_TIERS.find(({ upTo }) => share <= upTo)?.tier ?? "green",
    isLucky: true,
    share,
  };
}

export const formatShare = (share: number): string => {
  if (share > 0.99) return "over 99%";
  if (share < 0.01) return "under 1%";
  return `${Math.round(share * 100)}%`;
};
