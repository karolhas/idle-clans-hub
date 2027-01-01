import {
  fetchClanByName,
  fetchClanExperience,
  fetchClanLeaderboardProfile,
  fetchLeaderboardProfile,
  fetchPlayerProfile,
} from "@/lib/api/apiService";
import type { ClanData } from "@/types/clan.types";
import type { Player } from "@/types/player.types";
import { getClanExperiences } from "@/utils/clan/clanDetails";
import { parseClanRanking } from "@/utils/clan/clanRanking";
import { parseClanSkills } from "@/utils/parseClanSkills";
import type { Progress } from "@/utils/player/achievements";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import { getBossStats, getSkillStats } from "@/utils/player/playerStats";

export interface PlayerCardData extends Progress {
  player: Player;
}

export interface ClanCardData extends Progress {
  clan: ClanData;
  name: string;
  /** XP that the clan gained in the last 7 days; absent when unknown. */
  weeklyXp?: number;
  /** Highest floor of the Arcane Tower. */
  towerFloor?: number;
}

const HOURS_IN_WEEK = 24 * 7;

/** The card is worth showing even when only the extra data is missing. */
const orNull = <T>(request: Promise<T | null>): Promise<T | null> =>
  request.catch(() => null);

export async function loadPlayerCard(name: string): Promise<PlayerCardData> {
  const player = await fetchPlayerProfile(name);
  const ranking = await orNull(
    fetchLeaderboardProfile(player.username, toLeaderboardMode(player.gameMode))
  );
  return {
    player,
    skills: getSkillStats(player.skillExperiences, ranking),
    bosses: getBossStats(player.pvmStats, ranking),
    rank: ranking?.totalLevelResult?.rank,
  };
}

export async function loadClanCard(searchedName: string): Promise<ClanCardData> {
  const clan = parseClanSkills(await fetchClanByName(searchedName));
  const name = clan.clanName || clan.guildName || searchedName;
  const [ranking, experience] = await Promise.all([
    orNull(fetchClanLeaderboardProfile(name)),
    orNull(fetchClanExperience(name, HOURS_IN_WEEK)),
  ]);
  const { clanPvmStats } = parseClanRanking(ranking);
  return {
    clan,
    name,
    skills: getSkillStats(getClanExperiences(clan.skills), ranking),
    bosses: clanPvmStats ? getBossStats(clanPvmStats, ranking) : [],
    rank: ranking?.totalLevelResult?.rank,
    weeklyXp: experience?.totalExperience,
    towerFloor: clanPvmStats?.ArcaneTowerHighestFloor,
  };
}
