import type { ClanCardData, PlayerCardData } from "@/lib/cards/cardData";
import type { Clan } from "@/types/clan.types";
import type { Player } from "@/types/player.types";
import {
  CLAN_SIZE,
  getClanHouse,
  getClanRole,
  type ClanRole,
} from "@/utils/clan/clanDetails";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { getItemImage, isEnchanted } from "@/utils/equipmentHelper";
import { formatNumber, toSentence } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import {
  getAchievements,
  getProfileTier,
  type Progress,
} from "@/utils/player/achievements";
import {
  getMasteryProgress,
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
  formatProfileDate,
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
  picture: string;
  value: string;
  note?: string;
  tier: Tier;
}

export interface GearTile {
  /** Absent for an empty slot. */
  picture?: string;
  tier: Tier;
}

/** Everything that a card shows, ready to be drawn. */
export interface CardContent {
  name: string;
  tier: Tier;
  /** One line under the name. */
  details: string[];
  badges: CardBadge[];
  facts: CardFact[];
  skills: CardTile[];
  bosses: CardTile[];
  gear?: GearTile[];
  leaders?: { leader?: string; deputies: string[] };
}

const GEAR_SLOTS = [
  "rightHand",
  "leftHand",
  "ammunition",
  "head",
  "body",
  "legs",
  "gloves",
  "boots",
  "cape",
  "belt",
  "amulet",
  "earrings",
  "jewellery",
  "bracelet",
  "pet",
];

/** Lower places of a boss are left out, so that the good ones stand out. */
const NOTABLE_RANK = 1000;
const TOWER_PICTURE = "/gameimages/tower_climber_token.png";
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

const THOUSAND = 1_000;
const MILLION = 1_000_000;

/** "372M", "44K" or "4,436": whole numbers, as little fits next to a picture. */
const formatTile = (value: number): string => {
  if (value >= MILLION) return `${Math.floor(value / MILLION)}M`;
  if (value >= 10 * THOUSAND) return `${Math.floor(value / THOUSAND)}K`;
  return formatNumber(value);
};

const formatRank = (rank?: number) => (rank ? `#${formatNumber(rank)}` : "");

/** Levels say nothing once all of them are 120, so XP and places replace them. */
const getSkillTiles = (skills: SkillStats[]): CardTile[] => {
  const isMaxed = skills.every(({ level }) => level >= MAX_LEVEL);
  return skills.map(({ name, level, xp, rank }) => ({
    picture: `/skills/${name}.png`,
    value: isMaxed ? formatTile(xp) : String(level),
    note: isMaxed ? formatRank(rank) : formatShort(xp),
    tier: getSkillTier(level, xp),
  }));
};

/** Players get colours for kills, clans for places, as on their profiles. */
const getBossTiles = (
  bosses: Progress["bosses"],
  towerFloor = 0,
  isClan = false
): CardTile[] => [
  ...bosses.map(({ image, kills, rank }) => ({
    picture: image,
    value: formatTile(kills),
    note: rank && rank <= NOTABLE_RANK ? formatRank(rank) : undefined,
    tier: isClan ? getRankTier(rank ?? Infinity) : getKillTier(kills),
  })),
  {
    picture: TOWER_PICTURE,
    value: String(towerFloor),
    note: "floor",
    tier: towerFloor > 0 ? "cyan" : "none",
  },
];

const getTotals = ({ skills, rank }: Progress, rankName: string): CardFact[] => {
  const totalLevel = getTotalLevel(skills);
  return [
    {
      name: "Total level",
      value: formatNumber(totalLevel),
      tier: totalLevel >= MAX_TOTAL_LEVEL ? "orange" : undefined,
    },
    {
      name: rankName,
      value: formatRank(rank) || "–",
      tier: rank ? getRankTier(rank) : undefined,
    },
    { name: "Total XP", value: formatShort(getTotalXp(skills)) },
  ];
};

const getPlayerBadges = (data: PlayerCardData): CardBadge[] => {
  const { player } = data;
  const title = player.equippedTitle?.toLowerCase();
  const titleLabel = formatTitle(player.equippedTitle);
  const siteRole = getSiteRole(player.username);
  const mode = formatGameMode(player.gameMode);

  const badges: (CardBadge | false | undefined)[] = [
    titleLabel !== null &&
      title !== undefined && {
        label: titleLabel,
        tier: TITLE_TIERS[title] ?? "green",
        picture: TITLE_TIERS[title] && `/titles/${title}.png`,
      },
    siteRole && SITE_ROLE_DETAILS[siteRole],
    ...(player.roles ?? []).map((role) => {
      const key = role.toLowerCase();
      return {
        label: formatRole(role),
        tier: ROLE_TIERS[key] ?? "green",
        picture: ROLE_TIERS[key] && `/roles/${key}.png`,
      } satisfies CardBadge;
    }),
    player.gameMode !== DEFAULT_MODE && {
      label: mode,
      tier: "white",
      picture: MODE_PICTURES[mode],
    },
    ...getAchievements(data, player).map(({ title: label, tier }) => ({
      label,
      tier,
    })),
  ];
  return badges.filter((badge) => Boolean(badge)) as CardBadge[];
};

const getGear = (equipment: Player["equipment"]): GearTile[] =>
  GEAR_SLOTS.map((slot) => {
    const item = getItem(equipment?.[slot]);
    if (!item) return { tier: "none" };
    const isGolden = /gold/i.test(item.name);
    return {
      picture: getItemImage(item),
      tier: isGolden ? "gold" : isEnchanted(item) ? "blue" : "white",
    };
  });

/** Raids and waves are not kills. */
const getTotalKills = (bosses: Progress["bosses"]): number =>
  bosses
    .filter(({ unit }) => unit === "kill")
    .reduce((sum, { kills }) => sum + kills, 0);

export const getPlayerCard = (data: PlayerCardData): CardContent => {
  const { player, skills, bosses } = data;
  const clan = getClanName(player);
  const since = formatProfileDate(player.creationDate);
  return {
    name: player.username,
    tier: getProfileTier(data),
    details: [
      clan ? `Clan ${clan}` : "No clan",
      since ? `Playing since ${since}` : "",
      player.taskNameOnLogout
        ? `Last task: ${toSentence(player.taskNameOnLogout)}`
        : "",
    ].filter(Boolean),
    badges: getPlayerBadges(data),
    facts: [
      ...getTotals(data, "Rank"),
      { name: "Mastery", value: `${getMasteryProgress(skills).toFixed(1)}%` },
      { name: "Boss kills", value: formatShort(getTotalKills(bosses)) },
    ],
    skills: getSkillTiles(skills),
    bosses: getBossTiles(bosses, player.pvmStats?.ArcaneTowerHighestFloor),
    gear: getGear(player.equipment),
  };
};

const getLeaders = (members: Clan[] = []): CardContent["leaders"] => {
  const getNames = (role: ClanRole) =>
    members
      .filter(({ rank }) => getClanRole(rank) === role)
      .map(({ memberName, memberDisplayName }) => memberDisplayName || memberName);
  const [leader] = getNames("Leader");
  return { leader, deputies: getNames("Deputy") };
};

export const getClanCard = (data: ClanCardData): CardContent => {
  const { clan, name, skills, bosses, weeklyXp } = data;
  const house = getClanHouse(clan.houseId);
  const minimum = clan.minimumTotalLevelRequired;
  const recruiting: CardBadge | undefined = clan.isRecruiting
    ? {
        label: minimum
          ? `Recruiting from level ${formatNumber(minimum)}`
          : "Recruiting",
        tier: "green",
      }
    : undefined;
  return {
    name,
    tier: getProfileTier(data),
    details: [
      clan.tag ? `Tag ${clan.tag}` : "",
      clan.language ?? "",
      house ? `${house.name}, +${house.boost}% XP` : "",
    ].filter(Boolean),
    badges: [
      ...(recruiting ? [recruiting] : []),
      ...getAchievements(data).map(({ title: label, tier }) => ({ label, tier })),
    ],
    facts: [
      { name: "Members", value: `${clan.memberlist?.length ?? 0}/${CLAN_SIZE}` },
      ...getTotals(data, "Clan rank"),
      ...(weeklyXp
        ? [{ name: "XP in 7 days", value: formatShort(weeklyXp) }]
        : []),
    ],
    skills: getSkillTiles(skills),
    bosses: bosses.length > 0 ? getBossTiles(bosses, data.towerFloor, true) : [],
    leaders: getLeaders(clan.memberlist),
  };
};

/** Pictures that have to be loaded before the card is drawn. */
export const getPicturePaths = ({
  badges,
  skills,
  bosses,
  gear = [],
}: CardContent): string[] => [
  ...new Set(
    [...badges, ...skills, ...bosses, ...gear].flatMap(({ picture }) =>
      picture ? [picture] : []
    )
  ),
];
