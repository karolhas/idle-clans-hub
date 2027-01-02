import { PICTURES } from "./pictures";

/** Light of a page in lists, close to the colour of its picture. */
export type Tint =
  | "gold"
  | "orange"
  | "red"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "cyan";

export interface NavPage {
  title: string;
  description: string;
  href: string;
  picture: string;
  tint: Tint;
}

export interface NavGroup {
  title: string;
  pages: NavPage[];
}

export const HOME: NavPage = {
  title: "Home",
  description: "Your character at a glance",
  href: "/",
  picture: PICTURES.home,
  tint: "red",
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Players and clans",
    pages: [
      {
        title: "Search",
        description: "Any player or clan by name",
        href: "/search",
        picture: PICTURES.search,
        tint: "gold",
      },
      {
        title: "Rankings",
        description: "The top of every skill, boss and clan",
        href: "/rankings",
        picture: PICTURES.rankings,
        tint: "orange",
      },
      {
        title: "Activity logs",
        description: "Who joined, left and donated in a clan",
        href: "/logs",
        picture: PICTURES.logs,
        tint: "red",
      },
    ],
  },
  {
    title: "Calculators",
    pages: [
      {
        title: "Skills and XP",
        description: "Time and items to reach a level",
        href: "/calculator",
        picture: PICTURES.skills,
        tint: "green",
      },
      {
        title: "Combat",
        description: "Kills and XP per hour for your gear",
        href: "/calculator/combat",
        picture: PICTURES.combat,
        tint: "red",
      },
      {
        title: "Money makers",
        description: "Tasks ranked by gold per hour",
        href: "/calculator/money-makers",
        picture: PICTURES.gold,
        tint: "gold",
      },
      {
        title: "Upgrades",
        description: "What is left to buy and what it costs",
        href: "/calculator/upgrades",
        picture: PICTURES.upgrades,
        tint: "blue",
      },
      {
        title: "Pets",
        description: "Pet levels, and pet tasks by XP and gold",
        href: "/calculator/pets",
        picture: PICTURES.pets,
        tint: "purple",
      },
    ],
  },
  {
    title: "Market",
    pages: [
      {
        title: "Deals",
        description: "Items listed below their daily average",
        href: "/market",
        picture: PICTURES.deals,
        tint: "pink",
      },
      {
        title: "Item prices",
        description: "Price and recipe of every item",
        href: "/items",
        picture: PICTURES.items,
        tint: "gold",
      },
      {
        title: "Ritual power",
        description: "The cheapest items to sacrifice",
        href: "/market/ritual",
        picture: PICTURES.ritual,
        tint: "cyan",
      },
    ],
  },
  {
    title: "Learn",
    pages: [
      {
        title: "Guides",
        description: "From the first hour to raids",
        href: "/guides",
        picture: PICTURES.guides,
        tint: "purple",
      },
      {
        title: "Game news",
        description: "Updates and events from the developers",
        href: "/news",
        picture: PICTURES.news,
        tint: "blue",
      },
    ],
  },
];

const ALL_PAGES = [HOME, ...NAV_GROUPS.flatMap(({ pages }) => pages)];

/** Pages opened from another page belong to its place in the menu. */
const RELATED_PAGES: Record<string, string> = {
  "/player": "/search",
  "/clan": "/search",
};

/** Address of the menu page that the player is on; the longest match wins. */
export const getActivePage = (pathname: string): string | undefined => {
  const parent = Object.keys(RELATED_PAGES).find((path) =>
    pathname.startsWith(`${path}/`)
  );
  if (parent) return RELATED_PAGES[parent];

  return ALL_PAGES.map(({ href }) => href)
    .filter(
      (href) =>
        pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
    )
    .sort((a, b) => b.length - a.length)[0];
};

export const getPage = (href: string | undefined): NavPage | undefined =>
  ALL_PAGES.find((page) => page.href === href);
