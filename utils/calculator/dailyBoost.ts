export const DAILY_BOOST_PERCENT = 30;

const HOUR = 3600;
const DAY = 24 * HOUR;
const BOOST_SECONDS = 2 * HOUR;
const COOLDOWN_SECONDS = 2 * HOUR;
const BOOSTS_PER_DAY = 4;

/** Part of a day that runs with the daily boost active (8 of 24 hours). */
export const DAILY_BOOST_SHARE = (BOOSTS_PER_DAY * BOOST_SECONDS) / DAY;

/**
 * Seconds needed to earn `xp` when the four daily boosts are claimed as soon as
 * they are available: 2h boosted, 2h cooldown, four times, then no boost until
 * the next day. Rates are XP per second.
 */
export function secondsWithDailyBoost(
    xp: number,
    plainRate: number,
    boostedRate: number
): number {
    if (xp <= 0) return 0;
    if (plainRate <= 0) return Infinity;

    const boostedPerDay = BOOSTS_PER_DAY * BOOST_SECONDS;
    const xpPerDay =
        boostedPerDay * boostedRate + (DAY - boostedPerDay) * plainRate;
    const fullDays = Math.floor(xp / xpPerDay);

    let seconds = fullDays * DAY;
    let left = xp - fullDays * xpPerDay;

    for (let i = 0; i < BOOSTS_PER_DAY; i++) {
        for (const [length, rate] of [
            [BOOST_SECONDS, boostedRate],
            [COOLDOWN_SECONDS, plainRate],
        ]) {
            if (left <= length * rate) return seconds + left / rate;
            left -= length * rate;
            seconds += length;
        }
    }

    return seconds + left / plainRate;
}
