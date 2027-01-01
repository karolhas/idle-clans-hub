import type { IconType } from "react-icons";
import {
  TbArrowBigUpLines,
  TbBook2,
  TbCalculator,
  TbChartCandle,
  TbCoins,
  TbFlame,
  TbHistory,
  TbHome,
  TbNews,
  TbPaw,
  TbSearch,
  TbSwords,
  TbTags,
  TbTrophy,
} from "react-icons/tb";

export interface NavPage {
  title: string;
  description: string;
  href: string;
  icon: IconType;
}

export interface NavGroup {
  title: string;
  pages: NavPage[];
}

export const HOME: NavPage = {
  title: "Home",
  description: "Your character at a glance",
  href: "/",
  icon: TbHome,
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Players and clans",
    pages: [
      {
        title: "Search",
        description: "Any player or clan by name",
        href: "/search",
        icon: TbSearch,
      },
      {
        title: "Rankings",
        description: "The top of every skill, boss and clan",
        href: "/rankings",
        icon: TbTrophy,
      },
      {
        title: "Activity logs",
        description: "Who joined, left and donated in a clan",
        href: "/logs",
        icon: TbHistory,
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
        icon: TbCalculator,
      },
      {
        title: "Combat",
        description: "Kills and XP per hour for your gear",
        href: "/calculator/combat",
        icon: TbSwords,
      },
      {
        title: "Money makers",
        description: "Tasks ranked by gold per hour",
        href: "/calculator/money-makers",
        icon: TbCoins,
      },
      {
        title: "Upgrades",
        description: "What is left to buy and what it costs",
        href: "/calculator/upgrades",
        icon: TbArrowBigUpLines,
      },
      {
        title: "Pets",
        description: "Pet levels, and pet tasks by XP and gold",
        href: "/calculator/pets",
        icon: TbPaw,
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
        icon: TbTags,
      },
      {
        title: "Item prices",
        description: "Price and recipe of every item",
        href: "/items",
        icon: TbChartCandle,
      },
      {
        title: "Ritual power",
        description: "The cheapest items to sacrifice",
        href: "/market/ritual",
        icon: TbFlame,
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
        icon: TbBook2,
      },
      {
        title: "Game news",
        description: "Updates and events from the developers",
        href: "/news",
        icon: TbNews,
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
