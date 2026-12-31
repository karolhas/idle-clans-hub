import type { PlayerExperience } from "@/types/clan.types";
import { getSkillGains, type SkillGain } from "@/utils/clan/clanActivity";

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS_SHOWN = 7;

export interface DayGain {
  /** Midnight of the day, UTC. */
  date: Date;
  xp: number;
}

const toDayKey = (time: number) => new Date(time).toISOString().slice(0, 10);

/** XP of each of the last seven days, the oldest first; quiet days are 0. */
export const getDailyGains = (
  timeline: PlayerExperience["timeline"] | undefined,
  now: number
): DayGain[] => {
  const xpByDay = new Map<string, number>();
  for (const { timestamp, totalExperience } of timeline ?? []) {
    const day = toDayKey(Date.parse(timestamp));
    xpByDay.set(day, (xpByDay.get(day) ?? 0) + totalExperience);
  }
  return Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const day = toDayKey(now - (DAYS_SHOWN - 1 - index) * DAY_MS);
    return { date: new Date(day), xp: xpByDay.get(day) ?? 0 };
  });
};

export const getPlayerSkillGains = (
  experience: PlayerExperience | null | undefined
): SkillGain[] =>
  getSkillGains(
    Object.fromEntries(
      Object.entries(experience?.skillTotals ?? {}).map(
        ([skill, { experience: xp }]) => [skill, xp]
      )
    )
  );
