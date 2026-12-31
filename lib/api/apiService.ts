import axios from 'axios';
import { Player } from '@/types/player.types';
import { ClanCupStanding, ClanData, ClanExperience, ClanLog } from '@/types/clan.types';
import { LeaderboardData, LeaderboardProfile, GameMode, LeaderboardStat, EntityType, LeaderboardCategory, LeaderboardEntry } from '@/types/leaderboard.types';
import { API_BASE_URL, DEFAULT_TIMEOUT, LOGS_TIMEOUT } from './config';

interface LeaderboardApiEntry {
    username?: string;
    name?: string;
    level?: number;
    score?: number;
    expCapDate?: number;
}

export const fetchPlayerProfile = async (username: string): Promise<Player> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/Player/profile/${encodeURIComponent(username)}`,
            { timeout: DEFAULT_TIMEOUT }
        );
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ECONNABORTED') {
                throw new Error('Request timed out. Please try again.');
            }
            if (error.response?.status === 404) {
                throw new Error('Player not found.');
            }
        }
        throw new Error('Failed to fetch player data. Please try again.');
    }
};

export const fetchClanByName = async (clanName: string): Promise<ClanData> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/Clan/recruitment/${encodeURIComponent(clanName)}`,
            { timeout: DEFAULT_TIMEOUT }
        );
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ECONNABORTED') {
                throw new Error('Request timed out. Please try again.');
            }
            if (error.response?.status === 404) {
                throw new Error('Clan not found.');
            }
        }
        throw new Error('Failed to fetch clan data. Please try again.');
    }
};

const fetchRankingProfile = async (
    leaderboardName: string,
    name: string
): Promise<LeaderboardProfile | null> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/Leaderboard/profile/${encodeURIComponent(leaderboardName)}/${encodeURIComponent(name)}`,
            { timeout: DEFAULT_TIMEOUT }
        );
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            return null;
        }
        throw new Error('Failed to fetch leaderboard profile.');
    }
};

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

/** Clan data that the API answers with 404 when there is none yet. */
const fetchOptionalClanData = async <T>(
    path: string,
    params: Record<string, string | number | boolean>,
    errorMessage: string
): Promise<T | null> => {
    try {
        const response = await axios.get<T>(`${API_BASE_URL}/${path}`, {
            timeout: DEFAULT_TIMEOUT,
            params,
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            return null;
        }
        throw new Error(errorMessage);
    }
};

/** XP gained by a clan and its members; null when nobody gained any. */
export const fetchClanExperience = (
    clanName: string,
    hours: number
): Promise<ClanExperience | null> =>
    fetchOptionalClanData<ClanExperience>(
        `Clan/${encodeURIComponent(clanName)}/experience`,
        { hours },
        'Failed to fetch clan activity. Please try again.'
    );

/** The clan's place in every cup objective; empty when it has no result. */
export const fetchClanCupStandings = async (
    clanName: string,
    previousCup: boolean
): Promise<ClanCupStanding[]> => {
    const standings = await findInClanModes(async (gameMode) => {
        const result = await fetchOptionalClanData<ClanCupStanding[]>(
            `ClanCup/standings/${encodeURIComponent(clanName)}`,
            { gameMode, previousCup },
            'Failed to fetch Clan Cup standings. Please try again.'
        );
        return result?.length ? result : null;
    });
    return standings ?? [];
};

/** Clan credits paid for the previous cup; null until they are paid out. */
export const fetchPreviousCupCredits = async (
    clanName: string
): Promise<number | null> => {
    const reward = await fetchOptionalClanData<{ creditsAwarded: number }>(
        `ClanCup/rewards/${encodeURIComponent(clanName)}/previous`,
        {},
        'Failed to fetch Clan Cup rewards.'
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
    try {
        const response = await axios.get<ClanLog[]>(
            `${API_BASE_URL}/Clan/logs/clan/${path}`,
            { timeout: LOGS_TIMEOUT, params: { skip: 0, limit } }
        );
        return response.data ?? [];
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response?.status === 404) return [];
            if (error.code === 'ECONNABORTED') {
                throw new Error('Request timed out. Please try again.');
            }
        }
        throw new Error('Failed to fetch logs. Please try again.');
    }
};

export const fetchServerInfo = async (): Promise<number> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/Server/info`,
            { timeout: DEFAULT_TIMEOUT }
        );
        const servers: { currentPlayers: number }[] = response.data?.allServers ?? [];
        return servers.reduce((sum, s) => sum + s.currentPlayers, 0);
    } catch {
        throw new Error('Failed to fetch server info.');
    }
};

export const fetchLeaderboard = async (
    gameMode: GameMode,
    entityType: EntityType,
    category: LeaderboardCategory,
    stat: LeaderboardStat,
    startCount: number = 1,
    pageSize: number = 100
): Promise<LeaderboardData> => {
    try {
        const apiGameMode = gameMode.replace(/_/g, '');
        const leaderboardName = entityType === 'pet' ? `pets:${apiGameMode}` : `${entityType}s:${apiGameMode}`;
        const endCount = startCount + pageSize - 1;
        const response = await axios.get(
            '/api/leaderboard',
            {
                timeout: DEFAULT_TIMEOUT,
                params: {
                    leaderboardName,
                    name: stat,
                    startCount,
                    maxCount: endCount,
                }
            }
        );

        const isTotalLevel = category === 'skills' && stat === 'total_level';

        let entries: LeaderboardEntry[] = [];
        if (Array.isArray(response.data)) {
            entries = response.data.map((entry: LeaderboardApiEntry, index: number) => ({
                rank: startCount + index,
                name: entry.username || entry.name || `Player ${startCount + index}`,
                value: isTotalLevel ? (entry.level || 0) : (entry.score || 0),
                level: entry.level || 0,
                exp: entry.score || 0,
                expCapDate: entry.expCapDate ?? null,
            }));
        }

        return {
            entries,
            totalCount: entries.length
        };
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ECONNABORTED') {
                throw new Error('Request timed out. Please try again.');
            }
            if (error.response?.status === 404) {
                return { entries: [], totalCount: 0 };
            }
        }
        throw new Error('Failed to fetch leaderboard data. Please try again.');
    }
};
