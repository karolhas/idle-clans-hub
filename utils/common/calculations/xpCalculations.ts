import { MAX_LEVEL, XP_TABLE } from "../constants/xpTable";

export function getLevel(experience: number): number {
  let level = MAX_LEVEL;
  while (level > 1 && experience < XP_TABLE[level]) {
    level--;
  }
  return level;
}

export function getXpForLevel(level: number): number {
  return XP_TABLE[level] ?? Infinity;
}
