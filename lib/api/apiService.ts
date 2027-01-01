import { Player } from '@/types/player.types';
import { ClanCupStanding, ClanData, ClanExperience, ClanLog, PlayerExperience } from '@/types/clan.types';
import { LeaderboardData, LeaderboardProfile, GameMode, LeaderboardStat, EntityType, LeaderboardCategory } from '@/types/leaderboard.types';
import type { RareDrop } from '@/types/player.types';
import type { GameNews, HolidayEvent } from '@/types/news.types';
import { API_BASE_URL, LOGS_TIMEOUT } from './config';
import { getJson, getJsonOrNull } from './http';

interface LeaderboardApiEntry {
    username?: string;
    name?: string;
    level?: number;
    score?: number;
    expCapDate?: number;
}

export const fetchPlayerProfile = (username: string): Promise<Player> =>
    getJson<Player>(`${API_BASE_URL}/Player/profile/${encodeURIComponent(username)}`, {
        errorMessage: 'Failed to fetch player data. Please try again.',
        notFoundMessage: 'Player not found.',
    });

export const fetchClanByName = (clanName: string): Promise<ClanData> =>
    getJson<ClanData>(`${API_BASE_URL}/Clan/recruitment/${encodeURIComponent(clanName)}`, {
        errorMessage: 'Failed to fetch clan data. Please try again.',
        notFoundMessage: 'Clan not found.',
    });

const fetchRankingProfile = (
    leaderboardName: string,
    name: string
): Promise<LeaderboardProfile | null> =>
    getJsonOrNull<LeaderboardProfile>(
        `${API_BASE_URL}/Leaderboard/profile/${encodeURIComponent(leaderboardName)}/${encodeURIComponent(name)}`,
        { errorMessage: 'Failed to fetch leaderboard profile.' }
    );

export const fetchLeaderboardProfile = (
    username: string,
    gameMode: GameMode
): Promise<LeaderboardProfile | null> =>
    fetchRankingProfile(`players:${gameMode.replace(/_/g, '')}`, username);

/** XP of a player's pets by skill; null when none of them is ranked. */
export const fetchPetLeaderboardProfile = (
    username: string,
    gameMode: GameMode
): Promise<LeaderboardProfile | null> =>
    fetchRankingProfile(`pets:${gameMode.replace(/_/g, '')}`, username);

/** First non-null result; the API needs a clan's game mode but never tells it. */
const findInClanModes = async <T>(
    fetchForMode: (mode: string) => Promise<T | null>
): Promise<T | null> => {
    // Most clans are in the default ranking, so the others are only a fallback
    const defaultResult = await fetchForMode('default');
    if (defaultResult) return defaultResult;

    const [ironman, groupIronman] = await Promise.all([
        fetchForMode('ironman'),
        fetchForMode('groupironman'),
    ]);
    return ironman ?? groupIronman;
};

export const fetchClanLeaderboardProfile = (
    clanName: string
): Promise<LeaderboardProfile | null> =>
    findInClanModes(async (mode) => {
        const profile = await fetchRankingProfile(`clans:${mode}`, clanName);
        return Object.keys(profile?.fields ?? {}).length > 0 ? profile : null;
    });

/** XP gained by a clan and its members; null when nobody gained any. */
export const fetchClanExperience = (
    clanName: string,
    hours: number
): Promise<ClanExperience | null> =>
    getJsonOrNull<ClanExperience>(
        `${API_BASE_URL}/Clan/${encodeURIComponent(clanName)}/experience`,
        {
            params: { hours },
            errorMessage: 'Failed to fetch clan activity. Please try again.',
        }
    );

/** XP that a member gained for the clan; null when there was none. */
export const fetchPlayerExperience = (
    clanName: string,
    username: string,
    hours: number
): Promise<PlayerExperience | null> =>
    getJsonOrNull<PlayerExperience>(
        `${API_BASE_URL}/Clan/${encodeURIComponent(clanName)}/experience/player/${encodeURIComponent(username)}`,
        {
            params: { hours },
            errorMessage: 'Failed to fetch gained XP. Please try again.',
        }
    );

/** The clan's place in every cup objective; empty when it has no result. */
export const fetchClanCupStandings = async (
    clanName: string,
    previousCup: boolean
): Promise<ClanCupStanding[]> => {
    const standings = await findInClanModes(async (gameMode) => {
        const result = await getJsonOrNull<ClanCupStanding[]>(
            `${API_BASE_URL}/ClanCup/standings/${encodeURIComponent(clanName)}`,
            {
                params: { gameMode, previousCup },
                errorMessage: 'Failed to fetch Clan Cup standings. Please try again.',
            }
        );
        return result?.length ? result : null;
    });
    return standings ?? [];
};

/** Clan credits paid for the previous cup; null until they are paid out. */
export const fetchPreviousCupCredits = async (
    clanName: string
): Promise<number | null> => {
    const reward = await getJsonOrNull<{ creditsAwarded: number }>(
        `${API_BASE_URL}/ClanCup/rewards/${encodeURIComponent(clanName)}/previous`,
        { errorMessage: 'Failed to fetch Clan Cup rewards.' }
    );
    return reward?.creditsAwarded ?? null;
};

/** Newest logs of a clan, or of one of its members when playerName is given. */
export const fetchClanLogs = async (
    clanName: string,
    limit: number,
    playerName?: string
): Promise<ClanLog[]> => {
    const path = [clanName, playerName]
        .filter((part) => part !== undefined)
        .map(encodeURIComponent)
        .join('/');
    const logs = await getJsonOrNull<ClanLog[]>(
        `${API_BASE_URL}/Clan/logs/clan/${path}`,
        {
            params: { skip: 0, limit },
            timeout: LOGS_TIMEOUT,
            errorMessage: 'Failed to fetch logs. Please try again.',
        }
    );
    return logs ?? [];
};

/** Number of milestones that the game keeps for a player. */
export const MAX_MILESTONES = 50;
const ITEM_MILESTONE = 2;

/** Rare items a player got lately, newest first; many players have none. */
export const fetchRareDrops = async (username: string): Promise<RareDrop[]> => {
    const milestones = await getJson<
        { type: number; itemId: number; timestamp: number }[] | null
    >(`${API_BASE_URL}/Milestone/players`, {
        body: { usernames: [username], count: MAX_MILESTONES },
        errorMessage: 'Failed to fetch rare drops. Please try again.',
    });
    return (milestones ?? [])
        .filter(({ type }) => type === ITEM_MILESTONE)
        .map(({ itemId, timestamp }) => ({ itemId, timestamp }));
};

export const fetchServerInfo = async (): Promise<number> => {
    const { allServers } = await getJson<{
        allServers?: { currentPlayers: number }[];
    }>(`${API_BASE_URL}/Server/info`, {
        errorMessage: 'Failed to fetch server info.',
    });
    return (allServers ?? []).reduce((sum, s) => sum + s.currentPlayers, 0);
};

export const fetchHolidayEvent = (): Promise<HolidayEvent | null> =>
    getJsonOrNull<HolidayEvent>(`${API_BASE_URL}/HolidayEvent/current`, {
        errorMessage: 'Failed to fetch the current event.',
    });

export const fetchGameNews = (count: number): Promise<GameNews[]> =>
    getJson<GameNews[]>(`${API_BASE_URL}/news/latest`, {
        params: { count },
        errorMessage: 'Failed to fetch game news. Please try again.',
    });

export const fetchLeaderboard = async (
    gameMode: GameMode,
    entityType: EntityType,
    category: LeaderboardCategory,
    stat: LeaderboardStat,
    startCount: number = 1,
    pageSize: number = 100
): Promise<LeaderboardData> => {
    const apiGameMode = gameMode.replace(/_/g, '');
    const data = await getJsonOrNull<LeaderboardApiEntry[]>('/api/leaderboard', {
        params: {
            leaderboardName: `${entityType}s:${apiGameMode}`,
            name: stat,
            startCount,
            maxCount: startCount + pageSize - 1,
        },
        errorMessage: 'Failed to fetch leaderboard data. Please try again.',
    });

    const isTotalLevel = category === 'skills' && stat === 'total_level';
    const entries = (data ?? []).map((entry, index) => ({
        rank: startCount + index,
        name: entry.username || entry.name || `Player ${startCount + index}`,
        value: isTotalLevel ? (entry.level || 0) : (entry.score || 0),
        level: entry.level || 0,
        exp: entry.score || 0,
        expCapDate: entry.expCapDate ?? null,
    }));

    return { entries, totalCount: entries.length };
};
