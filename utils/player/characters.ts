export interface Character {
  name: string;
  clan?: string;
}

export interface SavedCharacters {
  list: Character[];
  /** Name of the character shown on the home page. */
  active: string | null;
}

export const NO_CHARACTERS: SavedCharacters = { list: [], active: null };

const isCharacter = (value: unknown): value is Character =>
  typeof (value as Character | null)?.name === "string";

export const isSameName = (a: string, b: string) =>
  a.toLowerCase() === b.toLowerCase();

export const parseCharacters = (saved: string): SavedCharacters => {
  const data = JSON.parse(saved);
  const list: Character[] = Array.isArray(data?.list)
    ? data.list.filter(isCharacter)
    : [];
  const active = list.find(({ name }) => name === data.active) ?? list[0];
  return { list, active: active?.name ?? null };
};

export const addCharacter = (
  { list }: SavedCharacters,
  character: Character
): SavedCharacters => {
  const isSaved = list.some(({ name }) => isSameName(name, character.name));
  return {
    list: isSaved
      ? list.map((entry) =>
          isSameName(entry.name, character.name) ? character : entry
        )
      : [...list, character],
    active: character.name,
  };
};

export const removeCharacter = (
  { list, active }: SavedCharacters,
  name: string
): SavedCharacters => {
  const rest = list.filter((entry) => entry.name !== name);
  return {
    list: rest,
    active: active === name ? (rest[0]?.name ?? null) : active,
  };
};
