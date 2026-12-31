import type { GameNews } from "@/types/news.types";

const MAX_LENGTH = 220;

/** News come as HTML; only their text is shown, so nothing in it can run. */
const toText = (html: string): string =>
  new DOMParser()
    .parseFromString(html.replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, " "), "text/html")
    .body.textContent.replace(/\s+/g, " ")
    .replace(/^[\s.]+/, "")
    .trim();

/** The beginning of the news, cut between words. */
export const getNewsSummary = (body: string | null): string => {
  const text = toText(body ?? "");
  if (text.length <= MAX_LENGTH) return text;
  const cut = text.slice(0, MAX_LENGTH);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

const SOURCES: Record<string, string> = {
  "reddit.com": "Reddit",
  "steamcommunity.com": "Steam",
  "steampowered.com": "Steam",
  "steamstore": "Steam",
  "discord.com": "Discord",
};

/** Where the link leads; news without a safe link have none. */
export const getNewsSource = ({ linkUrl }: GameNews): string | null => {
  if (!linkUrl?.startsWith("https://")) return null;
  const { hostname } = new URL(linkUrl);
  const known = Object.keys(SOURCES).find((host) => hostname.includes(host));
  return known ? SOURCES[known] : hostname.replace(/^www\./, "");
};
