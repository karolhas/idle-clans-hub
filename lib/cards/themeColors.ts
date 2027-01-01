import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ThemeId } from "@/utils/preferences/themes";

/** Colours of one theme by name, such as colors["accent-text"]. */
export type ThemeColors = Record<string, string>;

const TOKENS_FILE = join(process.cwd(), "app/styles/tokens.css");
const THEME_BLOCK = /\[data-theme="([a-z]+)"\]\s*\{([^}]*)\}/g;
const COLOR = /--([a-z-]+):\s*(#[0-9a-f]{6});/g;

/** Pictures can't use CSS variables, so the colours are read from the file. */
export const parseThemeColors = (css: string): Record<string, ThemeColors> =>
  Object.fromEntries(
    [...css.matchAll(THEME_BLOCK)].map(([, theme, block]) => [
      theme,
      Object.fromEntries(
        [...block.matchAll(COLOR)].map(([, name, color]) => [name, color])
      ),
    ])
  );

let themes: Promise<Record<string, ThemeColors>> | undefined;

export const getThemeColors = async (theme: ThemeId): Promise<ThemeColors> => {
  themes ??= readFile(TOKENS_FILE, "utf8").then(parseThemeColors);
  return (await themes)[theme];
};
