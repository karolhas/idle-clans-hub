import { MAX_LEVEL } from "@/utils/common/constants/xpTable";

/**
 * One ladder of colours for everything that a player earns. The colours are in
 * styles/tokens.css; elements get one through data-tier.
 */
export type Tier =
  | "none"
  | "white"
  | "green"
  | "blue"
  | "purple"
  | "orange"
  | "red"
  | "gold"
  | "pink"
  | "cyan";

export const TRUE_MASTER_XP = 500_000_000;

interface Step {
  from: number;
  tier: Tier;
}

/** The first step that the value reaches decides, so the highest goes first. */
const findTier = (steps: Step[], value: number, below: Tier): Tier =>
  steps.find(({ from }) => value >= from)?.tier ?? below;

const LEVEL_STEPS: Step[] = [
  { from: MAX_LEVEL, tier: "orange" },
  { from: 110, tier: "purple" },
  { from: 100, tier: "blue" },
  { from: 90, tier: "green" },
];

export const KILL_STEPS: Step[] = [
  { from: 2500, tier: "red" },
  { from: 500, tier: "orange" },
  { from: 200, tier: "purple" },
  { from: 100, tier: "blue" },
  { from: 50, tier: "green" },
  { from: 1, tier: "white" },
];

const UPGRADE_STEPS: Step[] = [
  { from: 1, tier: "red" },
  { from: 0.75, tier: "purple" },
  { from: 0.5, tier: "blue" },
  { from: 0.25, tier: "green" },
];

const RANK_LIMITS: { upTo: number; tier: Tier }[] = [
  { upTo: 100, tier: "gold" },
  { upTo: 500, tier: "purple" },
  { upTo: 1000, tier: "blue" },
  { upTo: 5000, tier: "green" },
];

export const getSkillTier = (level: number, xp: number): Tier =>
  xp >= TRUE_MASTER_XP ? "red" : findTier(LEVEL_STEPS, level, "white");

export const getKillTier = (kills: number): Tier =>
  findTier(KILL_STEPS, kills, "none");

/** Upgrades with a single tier are only green, because nothing leads to them. */
export const getUpgradeTier = (value: number, maxTier: number): Tier => {
  if (value <= 0) return "none";
  if (maxTier <= 1) return "green";
  return findTier(UPGRADE_STEPS, value / maxTier, "white");
};

export const getRankTier = (rank: number): Tier =>
  RANK_LIMITS.find(({ upTo }) => rank <= upTo)?.tier ?? "none";

export interface NextKillTier {
  tier: Tier;
  killsLeft: number;
  /** From 0 to 100, counted from the colour that the player has now. */
  progress: number;
}

/** Null when the boss already has the highest colour. */
export const getNextKillTier = (kills: number): NextKillTier | null => {
  const next = KILL_STEPS.findLast(({ from }) => from > kills);
  if (!next) return null;
  const reached = KILL_STEPS.find(({ from }) => from <= kills)?.from ?? 0;
  return {
    tier: next.tier,
    killsLeft: next.from - kills,
    progress: ((kills - reached) / (next.from - reached)) * 100,
  };
};

/** Only these colours come with sparks and glow. */
export const isGlowing = (tier: Tier): boolean =>
  tier === "orange" || tier === "red" || tier === "gold";
