"use client";

import {
  addCharacter,
  NO_CHARACTERS,
  parseCharacters,
  removeCharacter,
  type Character,
  type SavedCharacters,
} from "@/utils/player/characters";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { createLocalStore } from "./localStore";
import { forgetTypedUsername } from "./typedUsername";

/** The player's own characters. No account: they stay in this browser. */
const store = createLocalStore<SavedCharacters>({
  key: STORAGE_KEYS.characters,
  fallback: NO_CHARACTERS,
  parse: parseCharacters,
  serialize: JSON.stringify,
  onChange: ({ active }) =>
    document.documentElement.toggleAttribute("data-character", Boolean(active)),
});

export const useCharacters = store.use;

export const getActiveCharacter = () => store.get().active;

export const useActiveCharacter = () => store.use().active;

/** The calculators follow the choice, whoever was looked up in them before. */
const changeCharacters = (characters: SavedCharacters) => {
  forgetTypedUsername();
  store.set(characters);
};

/** Adds the character, or updates its clan, and makes it the active one. */
export const saveCharacter = (character: Character) =>
  changeCharacters(addCharacter(store.get(), character));

export const chooseCharacter = (name: string) =>
  changeCharacters({ ...store.get(), active: name });

export const forgetCharacter = (name: string) =>
  changeCharacters(removeCharacter(store.get(), name));

/** Keeps the clan under the name in the character menu up to date. */
export const updateCharacterClan = (name: string, clan?: string) => {
  const saved = store.get();
  const character = saved.list.find((entry) => entry.name === name);
  if (!character || character.clan === clan) return;
  store.set({
    ...saved,
    list: saved.list.map((entry) => (entry === character ? { name, clan } : entry)),
  });
};
