import type { LeaderboardProfile } from "@/types/leaderboard.types";
import type { PvmStats } from "@/types/pvm.types";

const PVM_FIELDS: Record<keyof PvmStats, string> = {
  Griffin: "griffin",
  Devil: "devil",
  Hades: "hades",
  Zeus: "zeus",
  Medusa: "medusa",
  Chimera: "chimera",
  Kronos: "kronos",
  Sobek: "sobek",
  Mesines: "mesines",
  ReckoningOfTheGods: "reckoning_of_the_gods",
  GuardiansOfTheCitadel: "guardians_of_the_citadel",
  BloodmoonMassacre: "bloodmoon_massacre",
  MalignantSpider: "malignant_spider",
  SkeletonWarrior: "skeleton_warrior",
  OtherworldlyGolem: "otherworldly_golem",
  ArcaneTowerHighestFloor: "arcane_tower_highest_floor",
};

export function parseClanRanking(
  profile: LeaderboardProfile | null | undefined
): { skillRanks: Record<string, number>; clanPvmStats: PvmStats | null } {
  const fields = profile?.fields;
  if (!fields) return { skillRanks: {}, clanPvmStats: null };

  return {
    skillRanks: Object.fromEntries(
      Object.entries(fields).map(([key, { rank }]) => [key.toLowerCase(), rank])
    ),
    clanPvmStats: Object.fromEntries(
      Object.entries(PVM_FIELDS).map(([boss, field]) => [
        boss,
        fields[field]?.score ?? 0,
      ])
    ) as unknown as PvmStats,
  };
}
