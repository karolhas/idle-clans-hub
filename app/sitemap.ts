import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { guides } from "@/utils/guides/guides-data";
import { getItemSlug, getPageItems } from "@/utils/items/itemPages";

const PAGES = [
  "",
  "/search",
  "/rankings",
  "/calculator",
  "/calculator/combat",
  "/calculator/money-makers",
  "/calculator/upgrades",
  "/calculator/pets",
  "/market",
  "/market/shop",
  "/market/ritual",
  "/items",
  "/logs",
  "/guides",
  "/news",
  "/about",
  "/contact",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES,
    ...guides.map(({ slug }) => `/guides/${slug}`),
    ...getPageItems().map((item) => `/items/${getItemSlug(item)}`),
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
