import { SkillItem } from '@/types/calculator.types';
import { getLevel } from '@/utils/common/calculations/xpCalculations';

const GROUP_EFFORT_BONUS = 10;

/**
 * Chance in % that a plunder succeeds. Every listed skill fills an equal share
 * of the gap between the base chance and 100%, up to its own level cap.
 */
export function getPlunderSuccessChance(
    item: Pick<SkillItem, 'baseSuccess' | 'successSkills'>,
    skillExperiences: Record<string, number>,
    groupEffort: boolean
): number {
    const base = item.baseSuccess ?? 100;
    const skills = Object.entries(item.successSkills ?? {});
    const progress = skills.length
        ? skills.reduce((sum, [skill, cap]) => {
              const level = getLevel(skillExperiences[skill] || 0);
              return sum + Math.min(level, cap) / cap;
          }, 0) / skills.length
        : 0;

    return Math.min(
        100,
        base + (100 - base) * progress + (groupEffort ? GROUP_EFFORT_BONUS : 0)
    );
}
