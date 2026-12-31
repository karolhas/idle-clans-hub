import type { CSSProperties, ReactNode } from "react";
import type { Tier } from "@/utils/player/prestige";

// Cards next to each other start at different moments, so they never blink
// together. The numbers have no common multiple close to the loop length.
const SPARK_LOOP_S = 15;
const SPARK_STEP_S = 2.3;
const SHEEN_LOOP_S = 7;
const SHEEN_STEP_S = 1.7;
const HALO_STEP_S = 0.7;
const HALO_STEPS = 5;

const startAt = (seconds: number) =>
  ({ "--d": `-${seconds.toFixed(1)}s` }) as CSSProperties;

/** Sparks that drift up behind something a player has earned. */
export const Sparks = ({ index = 0 }: { index?: number }) => (
  <i
    aria-hidden="true"
    className="ic-fx"
    style={startAt((index * SPARK_STEP_S) % SPARK_LOOP_S)}
  />
);

/** Slow light that crosses something finished. */
export const Sheen = ({ index = 0 }: { index?: number }) => (
  <i
    aria-hidden="true"
    className="ic-sheen"
    style={startAt((index * SHEEN_STEP_S) % SHEEN_LOOP_S)}
  />
);

interface HaloProps {
  index?: number;
  tier?: Tier;
  children: ReactNode;
}

/** Soft light behind a picture. */
export const Halo = ({ index = 0, tier, children }: HaloProps) => (
  <span
    data-tier={tier}
    className="ic-halo"
    style={startAt((index % HALO_STEPS) * HALO_STEP_S)}
  >
    {children}
  </span>
);
