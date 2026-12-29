import { NextResponse } from 'next/server';
import { findWikiPage } from '@/utils/wiki/wikiPage';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page');

  if (!page) {
    return NextResponse.json({ error: 'Page parameter is required' }, { status: 400 });
  }

  try {
    const data = await findWikiPage(page);

    if (!data) {
      return NextResponse.json(
        { error: { code: 'missingtitle', info: 'Item not found in wiki' } },
        { status: 404 }
      );
    }

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch (error) {
    console.error('Wiki API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch wiki content' }, { status: 502 });
  }
}
