import type { Tier } from "./prestige";

export type SiteRole = "developer" | "creator" | "artist" | "helper" | "donator";

/** People who help the game or the Hub, by their in-game name. */
const SITE_ROLES: Record<string, SiteRole> = {
  Temsei: "developer",
  HSK: "creator",
  ZoEzi: "artist",
  Shakkuru: "helper",
  Dubz9: "helper",
  DonatorCasesHereKappaPride: "donator",
};

export const SITE_ROLE_DETAILS: Record<SiteRole, { label: string; tier: Tier }> = {
  developer: { label: "Game developer", tier: "gold" },
  creator: { label: "Site creator", tier: "purple" },
  artist: { label: "Artist", tier: "red" },
  helper: { label: "Site helper", tier: "blue" },
  donator: { label: "Donator", tier: "green" },
};

export const getSiteRole = (username: string): SiteRole | undefined =>
  SITE_ROLES[username];

/** Titles that have a picture in public/titles. */
export const TITLE_TIERS: Record<string, Tier> = {
  apprentice: "green",
  honourable: "blue",
  renowned: "red",
  exalted: "purple",
  grandmaster: "gold",
};

/** Roles that have a picture in public/roles. */
export const ROLE_TIERS: Record<string, Tier> = {
  moderator: "blue",
  contentcreator: "pink",
  wikicontributor: "cyan",
  qa: "orange",
};
