"use client";

import {
  DEFAULT_THEME,
  isTheme,
  THEMES,
  type ThemeId,
} from "@/utils/preferences/themes";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { createLocalStore } from "./localStore";

const setAttribute = (name: string, value: string | null) => {
  const { documentElement } = document;
  if (value === null) documentElement.removeAttribute(name);
  else documentElement.setAttribute(name, value);
};

/** Colours of the site. */
export const themeStore = createLocalStore<ThemeId>({
  key: STORAGE_KEYS.theme,
  fallback: DEFAULT_THEME,
  parse: (saved) => (isTheme(saved) ? saved : DEFAULT_THEME),
  onChange: (theme) => {
    setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEMES.find(({ id }) => id === theme)!.barColor);
  },
});

/** Everything that moves: pictures, sparks and page transitions. */
export const effectsStore = createLocalStore<boolean>({
  key: STORAGE_KEYS.effects,
  fallback: true,
  parse: (saved) => saved !== "off",
  serialize: (isOn) => (isOn ? "on" : "off"),
  onChange: (isOn) => setAttribute("data-fx", isOn ? null : "off"),
});

/** The side menu shows only icons. */
export const railStore = createLocalStore<boolean>({
  key: STORAGE_KEYS.rail,
  fallback: false,
  parse: (saved) => saved === "true",
  onChange: (isRail) => setAttribute("data-rail", isRail ? "true" : null),
});

/** Event whose banner the player closed. */
export const hiddenEventStore = createLocalStore<string>({
  key: STORAGE_KEYS.hiddenEvent,
  fallback: "",
  parse: (saved) => saved,
});
