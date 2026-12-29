// Names used in the game that can't be derived from the API key
const UPGRADE_NAMES: Record<string, string> = {
  upgrade_bloodmoon_fisherman: "Bloodmoon Fishing",
  upgrade_bloodmoon_helmet_upgrade: "Power Of The Moon",
  upgrade_skilling_ticket_boost: "Through The Wetlands",
  upgrade_loadouts_combat: "Combat Loadouts",
  upgrade_pet_here_fishy_fishy: "Here, Fishie, Fishie!",
  upgrade_pet_how_to_train_your_demon_pet: "How To Train Your Demon Pet",
  upgrade_pet_theyre_not_rocks_theyre_minerals:
    "They're Not Rocks, They're Minerals!",
  upgrade_pet_whos_a_good_boy: "Who's A Good Boy?",
};

export const formatUpgradeName = (name: string): string => {
  if (UPGRADE_NAMES[name]) return UPGRADE_NAMES[name];

  const nameToFormat = name.startsWith("upgrade_")
    ? name.slice("upgrade_".length)
    : name;
  return nameToFormat
    .split(/(?=[A-Z])|[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};
