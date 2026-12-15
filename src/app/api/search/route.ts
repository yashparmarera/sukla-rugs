import { NextResponse } from 'next/server';
import { searchStorefront } from '@/lib/shopify/client';
import { getSelectedCountry } from '@/lib/localization.server';
import { MAX_RECENT_SEARCH_TERM_LENGTH } from '@/lib/recent-searches';

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * Live search suggestions for the header search modal: products (with
 * country-aware prices), matching collections and journal articles, all from
 * the Shopify Storefront API. Never falls back to mock catalog data — when
 * Shopify is unavailable the modal shows its error state instead.
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (q.length === 0 || q.length > MAX_RECENT_SEARCH_TERM_LENGTH) {
    return NextResponse.json({ error: 'Invalid search term.' }, { status: 400, headers: NO_STORE });
  }

  const country = await getSelectedCountry();
  const results = await searchStorefront(q, { country });
  if (!results) {
    return NextResponse.json({ error: 'Search is temporarily unavailable.' }, { status: 502, headers: NO_STORE });
  }

  return NextResponse.json(results, { headers: NO_STORE });
}
