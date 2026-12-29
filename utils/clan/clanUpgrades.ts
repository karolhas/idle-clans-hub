interface ClanUpgrade {
  id: number;
  name: string;
  image: string;
  /** Bought in tiers; the API reports the tier under repeatableKey. */
  maxTier?: number;
  repeatableKey?: string;
}

export interface ClanUpgradeStatus extends ClanUpgrade {
  tier: number;
}

// Ids are the upgrade types from the game data
const CLAN_UPGRADES: ClanUpgrade[] = [
  { id: 16, name: "Get Up", image: "get_up" },
  { id: 17, name: "Strength In Numbers", image: "strength_in_numbers" },
  { id: 18, name: "Potioneering", image: "bigger_bottles" },
  { id: 19, name: "Group Effort", image: "group_effort" },
  { id: 20, name: "An Offer They Can't Refuse", image: "an_offer_they_cant_refuse" },
  { id: 21, name: "Yoink", image: "yoink" },
  { id: 22, name: "Bullseye", image: "bullseye" },
  { id: 23, name: "Gatherers", image: "gatherers" },
  { id: 30, name: "More Gathering", image: "gatherer_event_completions" },
  { id: 31, name: "No Time To Waste", image: "gatherer_event_cooldown" },
  { id: 32, name: "More Crafting", image: "crafting_event_completions" },
  { id: 33, name: "Gotta Get Crafting", image: "crafting_event_cooldown" },
  { id: 35, name: "Laid-back Events", image: "easy_events" },
  { id: 37, name: "Turkey Chasers", image: "turkey_chasers" },
  { id: 38, name: "Line The Turkeys Up", image: "line_the_turkeys_up" },
  { id: 51, name: "Keep 'em Coming", image: "auto_clan_boss" },
  { id: 52, name: "Clan Boss Slayers", image: "clan_boss_boost" },
  { id: 54, name: "Ways Of The Genie", image: "ways_of_the_genie" },
  {
    id: 65,
    name: "Royal Extermination",
    image: "royal_extermination",
    maxTier: 20,
    repeatableKey: "clan_upgrade_royal_extermination",
  },
  { id: 67, name: "Party Planner", image: "skilling_party_auto_run" },
  { id: 68, name: "Roll It!", image: "roll_it" },
  {
    id: 71,
    name: "Turkey Society",
    image: "turkey_society",
    maxTier: 5,
    repeatableKey: "clan_upgrade_turkey_society",
  },
  { id: 72, name: "Event Marathon", image: "event_marathon" },
];

/** Every clan upgrade with the tier the clan owns (0 = locked). */
export const getClanUpgrades = (
  serializedUpgrades?: string | null,
  repeatableCounts?: Record<string, number> | null,
): ClanUpgradeStatus[] => {
  const ownedIds = new Set((serializedUpgrades?.match(/\d+/g) ?? []).map(Number));

  return CLAN_UPGRADES.map((upgrade) => {
    const repeatableTier = upgrade.repeatableKey
      ? (repeatableCounts?.[upgrade.repeatableKey] ?? 0)
      : 0;
    return {
      ...upgrade,
      tier: Math.max(repeatableTier, ownedIds.has(upgrade.id) ? 1 : 0),
    };
  });
};
