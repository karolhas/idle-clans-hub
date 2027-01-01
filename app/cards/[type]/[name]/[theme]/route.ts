import { HttpError } from "@/lib/api/http";
import { loadClanCard, loadPlayerCard } from "@/lib/cards/cardData";
import { renderCard } from "@/lib/cards/renderCard";
import { isSameName } from "@/utils/player/characters";
import { isTheme } from "@/utils/preferences/themes";
import {
  getClanCard,
  getPlayerCard,
  type CardContent,
} from "@/utils/share/cardContent";

/** Seconds; chats remember a link for about as long. */
const MAX_AGE = 30 * 60;
const CACHED = `public, max-age=${MAX_AGE}, s-maxage=${MAX_AGE}, stale-while-revalidate=${MAX_AGE}`;
const NOT_FOUND = 404;
const BAD_GATEWAY = 502;

const LOADERS: Record<string, (name: string) => Promise<CardContent>> = {
  player: async (name) => getPlayerCard(await loadPlayerCard(name)),
  clan: async (name) => getClanCard(await loadClanCard(name)),
};

interface RouteContext {
  params: Promise<{ type: string; name: string; theme: string }>;
}

/**
 * "HSK" and "hsk" are two players, but for about a minute after somebody asks
 * for one of them, the game's API can answer with it for the other one too.
 */
const isOtherPlayer = (searchedName: string, name: string): boolean =>
  searchedName !== name && isSameName(searchedName, name);

/** Picture that chats show under a link to a player or a clan. */
export async function GET(_request: Request, { params }: RouteContext) {
  const { type, name, theme } = await params;
  const load = Object.hasOwn(LOADERS, type) ? LOADERS[type] : undefined;
  if (!load || !isTheme(theme)) return new Response(null, { status: NOT_FOUND });

  try {
    const content = await load(name);
    return await renderCard(content, theme, {
      "Cache-Control": isOtherPlayer(name, content.name) ? "no-store" : CACHED,
    });
  } catch (error) {
    const isMissing = error instanceof HttpError && error.status === NOT_FOUND;
    if (!isMissing) console.error("Card error:", error);
    return new Response(null, { status: isMissing ? NOT_FOUND : BAD_GATEWAY });
  }
}
