import {
  getAttackStyleName,
  getWeaknessName,
  type ProcessedBossData,
} from "./bossData";

/** Values shown in the boss windows, ready to display. */
export function getBossStats(boss: ProcessedBossData) {
  const { combatLevels, bonuses } = boss;

  return {
    hp: boss.health.toString(),
    keyRequired: boss.keyRequired,
    attackInterval: boss.attackInterval.toString(),
    attackStyle: getAttackStyleName(boss.attackStyle),
    weakness: getWeaknessName(boss.weakness),
    maxHit: boss.maxHit,
    attackLevel: combatLevels.attack.toString(),
    strengthLevel: combatLevels.strength.toString(),
    defenceLevel: combatLevels.defence.toString(),
    magicLevel: combatLevels.magic.toString(),
    archeryLevel: combatLevels.archery.toString(),
    meleeStrength: bonuses.melee.strength.toString(),
    meleeAccuracy: bonuses.melee.accuracy.toString(),
    meleeDefence: bonuses.melee.defence.toString(),
    archeryStrength: bonuses.archery.strength.toString(),
    archeryAccuracy: bonuses.archery.accuracy.toString(),
    archeryDefence: bonuses.archery.defence.toString(),
    magicStrength: bonuses.magic.strength.toString(),
    magicAccuracy: bonuses.magic.accuracy.toString(),
    magicDefence: bonuses.magic.defence.toString(),
  };
}

export type BossStats = Partial<ReturnType<typeof getBossStats>>;
