import type { Player } from "@/types/player.types";
import { capitalize, pluralize } from "@/utils/format";

const ROLE_LABELS: Record<string, string> = {
  qa: "QA",
  wikicontributor: "Wiki Contributor",
  contentcreator: "Content Creator",
};

export const formatRole = (role: string): string =>
  ROLE_LABELS[role.toLowerCase()] ?? capitalize(role);

/** Returns null when the player has no title equipped. */
export const formatTitle = (title?: string | null): string | null =>
  !title || title === "none" ? null : capitalize(title.replace(/_/g, " "));

/** The API can return blank entries, repeats and the current name. */
export const getPreviousNames = (
  names: (string | null)[] | null | undefined,
  currentName: string,
): string[] => {
  const cleaned = (names ?? []).map((name) => name?.trim() ?? "");
  return [...new Set(cleaned)].filter((name) => name && name !== currentName);
};

/** "8 Apr 2023", or null for a missing or placeholder date. */
export const formatProfileDate = (date?: string | null): string | null => {
  if (!date) return null;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 2000) {
    return null;
  }
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const GAME_MODES: Record<string, string> = {
  default: "Normal",
  ironman: "Ironman",
  group_ironman: "Group ironman",
  groupironman: "Group ironman",
};

export const formatGameMode = (mode: string): string =>
  GAME_MODES[mode] ?? capitalize(mode.replace(/_/g, " "));

/** The API rounds the time, so a player who is online can have a few minutes. */
const ONLINE_LIMIT_HOURS = 0.05;
const HOURS_IN_DAY = 24;
/** Up to two days, hours say more. */
const MAX_HOURS_SHOWN = 48;

export const isOnline = ({
  activeServerId,
  hoursOffline,
}: Pick<Player, "activeServerId" | "hoursOffline">): boolean =>
  Boolean(activeServerId) ||
  (hoursOffline !== undefined && hoursOffline < ONLINE_LIMIT_HOURS);

export const formatLastSeen = (hoursOffline?: number): string => {
  if (hoursOffline === undefined) return "Unknown";
  if (hoursOffline < 1) return "Less than an hour ago";
  if (hoursOffline < MAX_HOURS_SHOWN) {
    const hours = Math.round(hoursOffline);
    return `${hours} ${pluralize(hours, "hour")} ago`;
  }
  return `${Math.round(hoursOffline / HOURS_IN_DAY)} days ago`;
};

/** Name that the clan shows in the game; its API name can be an older one. */
export const getClanName = ({
  guildDisplayName,
  guildName,
}: Pick<Player, "guildDisplayName" | "guildName">): string | undefined =>
  guildDisplayName || guildName || undefined;
