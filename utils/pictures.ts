/**
 * Pictures that stand for the parts of the Hub. They come from the game, and the
 * few it has no good picture for are drawn in the same style (public/art).
 */
export const PICTURES = {
  home: "/gameimages/housing.png",
  search: "/art/magnifier.webp",
  rankings: "/gameimages/leaderboards.png",
  logs: "/gameimages/collection_log.png",
  skills: "/gameimages/boost_icon.png",
  combat: "/gameimages/teamwork.png",
  gold: "/gameimages/gold.png",
  upgrades: "/art/upgrades.webp",
  pets: "/gameimages/pet_melee_tier_8.png",
  deals: "/gameimages/localmarket.png",
  items: "/gameimages/rare_chest.png",
  ritual: "/gameimages/ritual_power_icon.png",
  guides: "/gameimages/arcane_tome.png",
  news: "/art/newspaper.webp",
  bosses: "/gameimages/marked_skull.png",
  equipment: "/gameimages/otherworldly_platebody.png",
  loadouts: "/gameimages/extraLoadouts.png",
  clan: "/gameimages/Clan.png",
  clanCup: "/gameimages/clan_cup.png",
  event: "/gameimages/christmas_present.png",
  raids: "/gameimages/Raids.png",
  tower: "/gameimages/tower_climber_token.png",
  online: "/gameimages/potion_of_swiftness.png",
  away: "/gameimages/offlineProgress.png",
  calendar: "/gameimages/clan_upgrade_event_marathon.png",
  since: "/gameimages/guide_v2.png",
  members: "/gameimages/clan_upgrade_strength_in_numbers.png",
  door: "/gameimages/raid_door.png",
  language: "/gameimages/questing_token.png",
  names: "/gameimages/rename_token.png",
} as const;

/** Pictures for the places that have nothing to show, see EmptyState. */
export const EMPTY_PICTURES = {
  /** A name has to be typed, or it was typed wrong. */
  name: "/art/empty-name.webp",
  /** Something has to be picked first. */
  choice: "/art/empty-lost.webp",
  nothing: "/art/empty-nothing.webp",
  offline: "/art/empty-offline.webp",
  done: PICTURES.rankings,
} as const;
