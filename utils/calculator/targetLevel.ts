import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";

/** The table of XP keeps 500M XP one level above the highest one. */
export const TRUE_MASTER_LEVEL = MAX_LEVEL + 1;

/** At the highest level the only goal left is True Master. */
export const getTargetFor = (currentExp: number, target: number): number => {
  if (getLevel(currentExp) >= MAX_LEVEL) return TRUE_MASTER_LEVEL;
  return target === TRUE_MASTER_LEVEL ? MAX_LEVEL : target;
};
