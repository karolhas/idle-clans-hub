import { CLAN_HOUSE_TIERS } from "@/utils/gamedata/calculator-constants";

export const CLAN_SIZE = 20;

const HOUSE_PICTURES = 6;

export interface ClanHouse {
  name: string;
  image: string;
  /** XP bonus in percent. */
  boost: number;
}

/** The clan's house; the game counts them from 0. Null when there is none. */
export const getClanHouse = (houseId?: number | null): ClanHouse | null => {
  if (houseId == null || houseId < 0) return null;
  const house = CLAN_HOUSE_TIERS[houseId + 1];
  if (!house || houseId >= HOUSE_PICTURES) return null;
  // "T6 (Castle)" is shown as "Castle"
  const name = house.name.match(/\((.+)\)/)?.[1] ?? house.name;
  return {
    name,
    image: `/gameimages/guild_house_${houseId + 1}.png`,
    boost: house.boost,
  };
};

export type ClanRole = "Leader" | "Deputy" | "Member";

const ROLES: Record<number, ClanRole> = { 1: "Deputy", 2: "Leader" };

export const getClanRole = (rank: number): ClanRole => ROLES[rank] ?? "Member";

/** Clan XP under the skill names that players have. */
export const getClanExperiences = (
  skills: Record<string, number> | undefined
): Record<string, number> =>
  Object.fromEntries(
    Object.entries(skills ?? {}).map(([name, xp]) => [
      // The API still uses the old name of Attack
      name === "Rigour" ? "attack" : name.toLowerCase(),
      xp,
    ])
  );
