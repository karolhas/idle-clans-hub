export const WIKI_URL = "https://idleclans.wiki";
const WIKI_API_URL = `${WIKI_URL}/w/api.php`;

export interface WikiPage {
  parse: { title: string; text: { "*": string } };
}

export const getWikiPageUrl = (title: string): string =>
  `${WIKI_URL}/w/${encodeURIComponent(title.replace(/ /g, "_"))}`;

// Differences between item names in the game and page titles on the wiki
const RESPELLINGS: [RegExp, string][] = [
  [/_\(tier_(\d+)\)$/, "_(Tier_$1)"],
  [/_of_sobek$/, "_of_Sobek"],
  [/_dragon_slayer_crossbow$/, "_DS_crossbow"],
];

/** The wiki's spelling of a page name, or null when there is no known one. */
export const getAlternativeName = (page: string): string | null => {
  const pageName = page.replace(/ /g, "_");
  const respelled = RESPELLINGS.reduce(
    (name, [pattern, replacement]) => name.replace(pattern, replacement),
    pageName,
  );
  return respelled === pageName ? null : respelled;
};

const queryWiki = async (
  params: Record<string, string>,
  fromBrowser: boolean,
) => {
  const query = new URLSearchParams({ ...params, format: "json" });
  // MediaWiki only sends CORS headers when the origin parameter is present
  if (fromBrowser) query.set("origin", "*");

  const response = await fetch(`${WIKI_API_URL}?${query}`);
  if (!response.ok) {
    throw new Error(`Wiki request failed: ${response.status}`);
  }
  return response.json();
};

/** Finds a wiki page by name; returns null when the wiki has no such page. */
export const findWikiPage = async (
  page: string,
  { fromBrowser = false } = {},
): Promise<WikiPage | null> => {
  const parsePage = async (name: string): Promise<WikiPage | null> => {
    const data = await queryWiki(
      { action: "parse", page: name, prop: "text", redirects: "true" },
      fromBrowser,
    );
    return data.parse ? data : null;
  };

  const exactMatch = await parsePage(getAlternativeName(page) ?? page);
  if (exactMatch) return exactMatch;

  const search = await queryWiki(
    { action: "query", list: "search", srsearch: page.replace(/_/g, " ") },
    fromBrowser,
  );
  const match = search.query?.search?.[0]?.title;
  return match ? parsePage(match) : null;
};
