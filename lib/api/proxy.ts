import { MARKET_TIMEOUT } from './config';

/**
 * Answers with JSON from the game's API and lets the CDN share it between all
 * visitors, because the API itself is slow and limits requests per address.
 */
export async function proxyCached(url: string, maxAge: number): Promise<Response> {
  try {
    const upstream = await fetch(url, {
      cache: 'no-store', // the CDN is the only cache, so answers don't age twice
      signal: AbortSignal.timeout(MARKET_TIMEOUT),
    });
    if (!upstream.ok) {
      return Response.json(
        { error: `Upstream API error: ${upstream.status}` },
        { status: upstream.status }
      );
    }
    return Response.json(await upstream.json(), {
      headers: {
        'Cache-Control': `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge}`,
      },
    });
  } catch (error) {
    console.error('Game API error:', error);
    return Response.json({ error: 'Game API is not available' }, { status: 502 });
  }
}
