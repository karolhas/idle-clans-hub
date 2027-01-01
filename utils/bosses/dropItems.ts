import { getAllItems } from "@/utils/gamedata/items";

/** The lists of drops write some names a bit differently than the game. */
const normalize = (name: string): string =>
  name.toLowerCase().replace(/['-]/g, "");

const idsByName = new Map(
  getAllItems().map(({ id, name }) => [normalize(name), id])
);

export const getDropItemId = (name: string): number | undefined =>
  idsByName.get(normalize(name));
