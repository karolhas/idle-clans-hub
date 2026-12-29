export const WIKI_URL = "https://idleclans.wiki";
const WIKI_API_URL = `${WIKI_URL}/w/api.php`;

export interface WikiPage {
  parse: { title: string; text: { "*": string } };
}

export const getWikiPageUrl = (title: string): string =>
  `${WIKI_URL}/w/${encodeURIComponent(title.replace(/ /g, "_"))}`;

const PET_PAGES: Record<string, string> = {
  magic: "Lil' wizard",
  melee: "Lil' fighter",
  archery: "Lil' archer",
  defence: "Lil' eclipse",
  gilded_pet_1: "Lil' companion",
  gilded_pet_2: "Lil' swagger",
  agility: "Lil' runner",
  brewing: "Lil' brewer",
  carpentry: "Lil' carpenter",
  crafting: "Lil' crafter",
  chef: "Lil' chef",
  enchanting: "Lil' enchanter",
  farming: "Lil' farmer",
  foraging: "Lil' forager",
  mining: "Lil' miner",
  plundering: "Lil' plunderer",
  smithing: "Lil' smither",
  woodcutting: "Lil' chopper",
};

// Items whose wiki title is spelled differently than in the game data
const RESPELLINGS: [RegExp, string][] = [
  [/battle_axe/i, "battleaxe"],
  [/philosopher_stone/i, "philosopher's_stone"],
  [/^(orange|green|red|black)_leather_(coat|trousers)$/i, "$1_$2"],
  [/^archery_boots$/i, "Archer's_boots"],
  [/^guardians_brewspoon$/i, "Guardian's_brewing_spoon"],
  [/^otherworldly_dragon_slayer_crossbow$/i, "Otherworldly_DS_crossbow"],
  [/^rigour_cape/i, "Attack_cape"],
  [/_of_sobek$/i, "_of_Sobek"],
  [/_\(?tier_(\d+)\)?$/i, "_(Tier_$1)"],
  [
    /(^|_)(archer|artisan|brewer|centaur|chef|fury|gatherer|guardian|knight|mage|minotaur|naga|necromancer|novice|sobek|warrior|wizard)s_/i,
    "$1$2's_",
  ],
];

/** Other titles the wiki may use for a page, in the order they are tried. */
export const getAlternativeNames = (page: string): string[] => {
  const names: string[] = [];
  const lowerPage = page.toLowerCase();

  const pet = Object.keys(PET_PAGES).find(
    (type) => lowerPage === type || lowerPage.startsWith(`${type} `),
  );
  if (pet) names.push(PET_PAGES[pet]);

  const pageName = page.replace(/ /g, "_");
  const respelled = RESPELLINGS.reduce(
    (name, [pattern, replacement]) => name.replace(pattern, replacement),
    pageName,
  );
  if (respelled !== pageName) names.push(respelled);

  return names;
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

  for (const name of [page, ...getAlternativeNames(page)]) {
    const data = await parsePage(name);
    if (data) return data;
  }

  const search = await queryWiki(
    { action: "query", list: "search", srsearch: page.replace(/_/g, " ") },
    fromBrowser,
  );
  const match = search.query?.search?.[0]?.title;
  return match ? parsePage(match) : null;
};
