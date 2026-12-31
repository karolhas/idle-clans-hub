import itemsData from "./items.json";

/** items.json is generated: refresh it with `npm run update-game-data`. */
export interface GameItem {
  id: number;
  /** Internal name, also the file name of the icon. */
  key: string;
  name: string;
  value: number;
  notSellable?: boolean;
  untradeable?: boolean;
  /** Removed from the game, or never added to it. */
  unavailable?: boolean;
  /** Invocation power for sacrificing one; absent when it can't be sacrificed. */
  ritualPower?: number;
  /** In the order of STAT_KEYS in utils/itemStats.ts; absent when all are 0. */
  stats?: number[];
}

const items = itemsData as GameItem[];
const itemsById = new Map(items.map((item) => [item.id, item]));

export const getAllItems = (): GameItem[] => items;

export const getItem = (
  id: number | string | null | undefined,
): GameItem | null => itemsById.get(Number(id ?? -1)) ?? null;
