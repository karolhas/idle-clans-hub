import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import type { ThemeId } from "@/utils/preferences/themes";
import { getSearchPath, type SearchTab } from "@/utils/search/searchPath";
import { CARD_HEIGHT, CARD_WIDTH, getCardPath, getShareUrl } from "./shareLinks";

const DESCRIPTIONS: Record<SearchTab, (name: string) => string> = {
  player: (name) =>
    `Skills, bosses, gear and upgrades of ${name} in Idle Clans.`,
  clan: (name) =>
    `Members, skills, bosses and Clan Cup results of ${name} in Idle Clans.`,
};

/** What search engines and chats show for the link to a profile. */
export const getProfileMetadata = (
  type: SearchTab,
  name: string,
  theme?: ThemeId
): Metadata => {
  const title = `${name} | Idle Clans Hub`;
  const description = DESCRIPTIONS[type](name);
  const image = {
    url: `${SITE_URL}${getCardPath(type, name, theme)}`,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    type: "image/png",
    alt: `Card of ${name} with levels and boss kills`,
  };
  return {
    title,
    description,
    // Every theme has its own link, but it is still the same profile
    alternates: { canonical: `${SITE_URL}${getSearchPath(type, name)}` },
    openGraph: {
      title,
      description,
      url: getShareUrl(type, name, theme),
      siteName: "Idle Clans Hub",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
};
