import type {
  EntityType,
  GameMode,
  LeaderboardCategory,
  LeaderboardStat,
} from "@/types/leaderboard.types";
import { capitalize, toSentence } from "@/utils/format";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";

export interface RankingOption {
  value: LeaderboardStat;
  label: string;
}

export interface RankingGroup {
  category: LeaderboardCategory;
  title: string;
  options: RankingOption[];
}

export const TOTAL_LEVEL: LeaderboardStat = "total_level";

const SKILLS = SKILL_ORDER as LeaderboardStat[];

/** Pets don't fight, so they have no combat skills. */
const COMBAT_SKILLS: LeaderboardStat[] = [
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "health",
];

const BOSSES: LeaderboardStat[] = [
  "zeus",
  "medusa",
  "griffin",
  "hades",
  "chimera",
  "devil",
  "kronos",
  "sobek",
  "mesines",
];

const RAIDS: LeaderboardStat[] = [
  "guardians_of_the_citadel",
  "reckoning_of_the_gods",
  "bloodmoon_massacre",
];

const toOptions = (stats: LeaderboardStat[]): RankingOption[] =>
  stats.map((value) => ({ value, label: capitalize(value) }));

const RAID_LABELS: Record<string, string> = {
  guardians_of_the_citadel: "Guardians of the Citadel",
  reckoning_of_the_gods: "Reckoning of the Gods",
  bloodmoon_massacre: "Bloodmoon Massacre",
};

/** Rankings that players, clans or pets have. */
export const getRankingGroups = (entityType: EntityType): RankingGroup[] => {
  const isPet = entityType === "pet";
  const skills: RankingGroup = {
    category: "skills",
    title: "Skills",
    options: [
      { value: TOTAL_LEVEL, label: "Total level" },
      ...toOptions(
        SKILLS.filter((skill) => !isPet || !COMBAT_SKILLS.includes(skill))
      ),
    ],
  };
  if (isPet) return [skills];
  return [
    skills,
    { category: "bosses", title: "Bosses", options: toOptions(BOSSES) },
    {
      category: "raids",
      title: "Raids",
      options: RAIDS.map((value) => ({
        value,
        label: RAID_LABELS[value] ?? toSentence(value),
      })),
    },
  ];
};

export const ENTITY_TYPES: { value: EntityType; label: string }[] = [
  { value: "player", label: "Players" },
  { value: "clan", label: "Clans" },
  { value: "pet", label: "Pets" },
];

export const GAME_MODES: { value: GameMode; label: string }[] = [
  { value: "default", label: "Normal" },
  { value: "ironman", label: "Ironman" },
  { value: "group_ironman", label: "Group ironman" },
];

const TICKS_PER_MS = 10_000;
/** .NET counts time from the year 1, JavaScript from 1970. */
const TICKS_BEFORE_1970 = 621_355_968_000_000_000;

/** The API's dates are .NET ticks; 0 means never. */
export const ticksToDate = (ticks: number | null | undefined): Date | undefined =>
  ticks && ticks > 0
    ? new Date((ticks - TICKS_BEFORE_1970) / TICKS_PER_MS)
    : undefined;
