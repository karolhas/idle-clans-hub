import type { ClanCardData, PlayerCardData } from "@/lib/cards/cardData";
import { CLAN_SIZE } from "@/utils/clan/clanDetails";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { capitalize, formatNumber } from "@/utils/format";
import {
  getAchievements,
  getProfileTier,
  type AchievementKind,
  type Progress,
} from "@/utils/player/achievements";
import {
  getTotalLevel,
  getTotalXp,
  MAX_TOTAL_LEVEL,
  type SkillStats,
} from "@/utils/player/playerStats";
import {
  getKillTier,
  getRankTier,
  getSkillTier,
  type Tier,
} from "@/utils/player/prestige";
import {
  formatGameMode,
  formatRole,
  formatTitle,
  getClanName,
} from "@/utils/player/profileDetails";
import {
  getSiteRole,
  ROLE_TIERS,
  SITE_ROLE_DETAILS,
  TITLE_TIERS,
} from "@/utils/player/tags";

export interface CardBadge {
  label: string;
  tier: Tier;
  /** Path in the public folder. */
  picture?: string;
}

export interface CardFact {
  name: string;
  value: string;
  tier?: Tier;
}

export interface CardTile {
  name: string;
  picture: string;
  value: string;
  tier: Tier;
}

/** What a card shows, ready to be drawn: only the best, to be read at a glance. */
export interface CardContent {
  name: string;
  tier: Tier;
  /** Said under the name. */
  detail: string;
  badges: CardBadge[];
  facts: CardFact[];
  skills: CardTile[];
  bosses: CardTile[];
}

/** Skills and bosses on a card, each in one row. */
export const TILES_IN_ROW = 5;
const BADGES_SHOWN = 2;
/** The facts and skills of the card already say the other achievements. */
const SHOWN_ACHIEVEMENTS: AchievementKind[] = ["mastery", "tower"];

const DEFAULT_MODE = "default";
const MODE_PICTURES: Record<string, string> = {
  Ironman: "/gameimages/Ironman.png",
  "Group ironman": "/gameimages/GroupIronman.png",
};

/** Three digits are enough: "2.93B", "372M", "20.9K", "9,891". */
export const formatShort = (value: number): string =>
  value < 10_000
    ? formatNumber(value)
    : value.toLocaleString("en-US", {
        notation: "compact",
        maximumSignificantDigits: 3,
        // 499.9M must not look like a True Master
        roundingMode: "floor",
      } as Intl.NumberFormatOptions);

const formatRank = (rank?: number) => (rank ? `#${formatNumber(rank)}` : "–");

const byPlace = (a: SkillStats, b: SkillStats) =>
  (a.rank ?? Infinity) - (b.rank ?? Infinity);

/** Levels say nothing once all of them are 120, so XP replaces them. */
const getBestSkills = (skills: SkillStats[]): CardTile[] => {
  const isMaxed = skills.every(({ level }) => level >= MAX_LEVEL);
  return [...skills]
    .sort((a, b) => b.xp - a.xp || byPlace(a, b))
    .slice(0, TILES_IN_ROW)
    .map(({ name, level, xp }) => ({
      name: capitalize(name),
      picture: `/skills/${name}.png`,
      value: isMaxed ? formatShort(xp) : String(level),
      tier: getSkillTier(level, xp),
    }));
};

/** Skills in which the clan is the highest in the rankings. */
const getBestPlaces = (skills: SkillStats[]): CardTile[] =>
  [...skills]
    .sort(byPlace)
    .slice(0, TILES_IN_ROW)
    .map(({ name, rank }) => ({
      name: capitalize(name),
      picture: `/skills/${name}.png`,
      value: formatRank(rank),
      tier: getRankTier(rank ?? Infinity),
    }));

/** Players get colours for kills, clans for places, as on their profiles. */
const getBestBosses = (
  bosses: Progress["bosses"],
  isClan = false
): CardTile[] =>
  bosses
    .filter(({ kills }) => kills > 0)
    .slice(0, TILES_IN_ROW)
    .map(({ name, image, kills, rank }) => ({
      name,
      picture: image,
      value: formatShort(kills),
      tier: isClan ? getRankTier(rank ?? Infinity) : getKillTier(kills),
    }));

const getTotalLevelFact = (skills: SkillStats[]): CardFact => {
  const totalLevel = getTotalLevel(skills);
  return {
    name: "Total level",
    value: formatNumber(totalLevel),
    tier: totalLevel >= MAX_TOTAL_LEVEL ? "orange" : undefined,
  };
};

const getRankFact = (name: string, rank?: number): CardFact => ({
  name,
  value: formatRank(rank),
  tier: rank ? getRankTier(rank) : undefined,
});

const getPlayerBadges = (data: PlayerCardData): CardBadge[] => {
  const { player } = data;
  const title = formatTitle(player.equippedTitle);
  const titleKey = player.equippedTitle?.toLowerCase() ?? "";
  const siteRole = getSiteRole(player.username);
  const mode = formatGameMode(player.gameMode);
  const badges: CardBadge[] = [];

  if (title) {
    badges.push({
      label: title,
      tier: TITLE_TIERS[titleKey] ?? "green",
      picture: TITLE_TIERS[titleKey] && `/titles/${titleKey}.png`,
    });
  }
  if (siteRole) badges.push(SITE_ROLE_DETAILS[siteRole]);
  if (player.gameMode !== DEFAULT_MODE) {
    badges.push({ label: mode, tier: "white", picture: MODE_PICTURES[mode] });
  }
  for (const role of player.roles ?? []) {
    const key = role.toLowerCase();
    badges.push({
      label: formatRole(role),
      tier: ROLE_TIERS[key] ?? "green",
      picture: ROLE_TIERS[key] && `/roles/${key}.png`,
    });
  }
  for (const { kind, title: label, tier } of getAchievements(data, player)) {
    if (SHOWN_ACHIEVEMENTS.includes(kind)) badges.push({ label, tier });
  }
  return badges.slice(0, BADGES_SHOWN);
};

export const getPlayerCard = (data: PlayerCardData): CardContent => {
  const { player, skills, bosses, rank } = data;
  const clan = getClanName(player);
  return {
    name: player.username,
    tier: getProfileTier(data),
    detail: clan ? `Clan ${clan}` : "No clan",
    badges: getPlayerBadges(data),
    facts: [
      getTotalLevelFact(skills),
      getRankFact("Rank", rank),
      { name: "Total XP", value: formatShort(getTotalXp(skills)) },
    ],
    skills: getBestSkills(skills),
    bosses: getBestBosses(bosses),
  };
};

const getRecruitingBadge = ({ clan }: ClanCardData): CardBadge[] => {
  if (!clan.isRecruiting) return [];
  const minimum = clan.minimumTotalLevelRequired;
  return [
    {
      label: minimum
        ? `Recruiting from level ${formatNumber(minimum)}`
        : "Recruiting",
      tier: "green",
    },
  ];
};

export const getClanCard = (data: ClanCardData): CardContent => {
  const { clan, name, skills, bosses, rank } = data;
  const isRanked = skills.some((skill) => skill.rank);
  return {
    name,
    tier: getProfileTier(data),
    detail: clan.tag ? `Clan tag ${clan.tag}` : "Clan",
    badges: getRecruitingBadge(data),
    facts: [
      { name: "Members", value: `${clan.memberlist?.length ?? 0}/${CLAN_SIZE}` },
      getRankFact("Clan rank", rank),
      getTotalLevelFact(skills),
    ],
    skills: isRanked ? getBestPlaces(skills) : getBestSkills(skills),
    bosses: getBestBosses(bosses, true),
  };
};

/** Pictures that have to be loaded before the card is drawn. */
export const getPicturePaths = ({
  badges,
  skills,
  bosses,
}: CardContent): string[] => [
  ...new Set(
    [...badges, ...skills, ...bosses].flatMap(({ picture }) => picture ?? [])
  ),
];
