import { SITE_URL } from "@/lib/site";
import { DEFAULT_THEME, type ThemeId } from "@/utils/preferences/themes";
import { getSearchPath, type SearchTab } from "@/utils/search/searchPath";

/** Size of the picture that chats show under a link. */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Picture of a player or a clan in the colours of a theme. */
export const getCardPath = (
  type: SearchTab,
  name: string,
  theme: ThemeId = DEFAULT_THEME
): string => `/cards${getSearchPath(type, name)}/${theme}`;

/** Link to a profile; the theme is left out when it is the default one. */
export const getShareUrl = (
  type: SearchTab,
  name: string,
  theme: ThemeId = DEFAULT_THEME
): string => {
  const url = `${SITE_URL}${getSearchPath(type, name)}`;
  return theme === DEFAULT_THEME ? url : `${url}/${theme}`;
};
