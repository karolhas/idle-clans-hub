import type { PickedUpgrades } from "./planner";

/** By the name of the character in lower case. */
export type SavedUpgradePlans = Record<
  string,
  { gold: number; picked: PickedUpgrades }
>;

export const NO_PLANS: SavedUpgradePlans = {};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Leaves out what an older version or another program saved. */
export const parseUpgradePlans = (saved: string): SavedUpgradePlans => {
  const data: unknown = JSON.parse(saved);
  if (!isObject(data)) return NO_PLANS;
  return Object.fromEntries(
    Object.entries(data)
      .filter((entry): entry is [string, Record<string, unknown>] => isObject(entry[1]))
      .map(([name, { gold, picked }]) => [
        name,
        {
          gold: typeof gold === "number" && gold > 0 ? gold : 0,
          picked: Object.fromEntries(
            Object.entries(isObject(picked) ? picked : {}).filter(
              ([, step]) => step === "next" || step === "max"
            )
          ) as PickedUpgrades,
        },
      ])
  );
};
