export interface PvmStats {
  Griffin: number;
  Devil: number;
  Hades: number;
  Zeus: number;
  Medusa: number;
  Chimera: number;
  Kronos: number;
  Sobek: number;
  Mesines: number;
  ReckoningOfTheGods: number;
  GuardiansOfTheCitadel: number;
  BloodmoonMassacre: number;
  MalignantSpider: number;
  SkeletonWarrior: number;
  OtherworldlyGolem: number;
  ArcaneTowerHighestFloor?: number;
}

export type BossCategory = "raids" | "bosses" | "clanBosses" | "eliteBosses";

export interface CategorizedBosses {
  raids: Record<string, number>;
  bosses: Record<string, number>;
  clanBosses: Record<string, number>;
  eliteBosses: Record<string, number>;
}
