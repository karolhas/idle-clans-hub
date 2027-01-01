import clanBossesData from "@/utils/bosses/clan_bosses.json";
import bossesData from "@/utils/bosses/bosses.json";
import type { Drop } from "@/utils/bosses/bossData";
import { getDropItemId } from "@/utils/bosses/dropItems";
import raidsData from "@/utils/bosses/raids.json";
import enemiesData from "@/utils/gamedata/enemies.json";

// Brings all enemies of the game: import it only on the server

export interface DropSource {
  name: string;
  kind: "enemy" | "boss" | "raid";
  image: string;
  /** In percent. */
  chance: number;
  /** Chance of a High Roller, only in one raid. */
  highRoller?: number;
  /** Average number of items in one drop. */
  amount: number;
}

interface NamedDrops {
  displayName: string;
  name: string;
  drops: Drop[];
}

const getImage = (key: string) => `/gameimages/${key}.png`;

const getAmount = (quantity: string): number => {
  const ends = quantity.replace(/,/g, "").match(/\d+/g)?.map(Number) ?? [1];
  return (ends[0] + ends[ends.length - 1]) / 2;
};

const sourcesByItem = new Map<number, DropSource[]>();
const add = (itemId: number | undefined, source: DropSource) => {
  if (itemId === undefined) return;
  sourcesByItem.set(itemId, [...(sourcesByItem.get(itemId) ?? []), source]);
};

const addAll = (list: NamedDrops[], kind: DropSource["kind"]) =>
  list.forEach(({ name, displayName, drops }) =>
    drops.forEach(({ item, quantity, chance }) => {
      const [usual, highRoller] = chance.match(/[\d.]+(?=%)/g)!.map(Number);
      add(getDropItemId(item), {
        name: displayName,
        kind,
        image: getImage(name),
        chance: usual,
        ...(highRoller && { highRoller }),
        amount: getAmount(quantity),
      });
    })
  );

const bossNames = new Set(bossesData.bosses.map(({ name }) => name));
enemiesData
  .filter(({ key }) => !bossNames.has(key))
  .forEach(({ key, name, loot }) => {
    // An enemy can have the same item in several amounts
    const byItem = new Map<number, { chance: number; total: number }>();
    loot.forEach(([itemId, amount, chance]) => {
      const sum = byItem.get(itemId) ?? { chance: 0, total: 0 };
      byItem.set(itemId, {
        chance: sum.chance + chance,
        total: sum.total + amount * chance,
      });
    });
    byItem.forEach(({ chance, total }, itemId) =>
      add(itemId, {
        name,
        kind: "enemy",
        image: getImage(key),
        chance,
        amount: total / chance,
      })
    );
  });
addAll(bossesData.bosses, "boss");
addAll(clanBossesData.clanBosses, "boss");
addAll(raidsData.raids, "raid");

/** Enemies, bosses and raids that drop the item, best chance first. */
export const getDropSources = (itemId: number): DropSource[] =>
  (sourcesByItem.get(itemId) ?? []).toSorted((a, b) => b.chance - a.chance);
