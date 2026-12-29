import { XP_TABLE } from '@/utils/common/constants/xpTable';

export function getLevelFromXp(xp: number): number {
    for (let level = 120; level >= 1; level--) {
        if (xp >= XP_TABLE[level]) return level;
    }
    return 1;
}
