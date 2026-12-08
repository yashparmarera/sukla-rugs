/**
 * Collection-based routing for the /shop page favourites-first ordering.
 *
 * The Shopify admin manually orders each category collection (favourites
 * first) and the storefront queries that collection with
 * sortKey: COLLECTION_DEFAULT, reverse: false, so the manual order is the
 * featured order. No featured-rank metafield is needed.
 *
 * Routing rules (approved design):
 *   1. A named collection param (Area Rugs column: bestseller, runners,
 *      premium-rugs, round-rugs, shaped-rugs) always wins. Construction and
 *      material filters then narrow that collection locally — the page never
 *      switches to a broader collection.
 *   2. A construction filter with a mapped collection queries that
 *      collection; every other filter (material, color, room, style) is
 *      applied locally over the collection's manual order.
 *   3. Material-only filters keep the all-rugs order (shop-all collection, or
 *      the all-products query) and narrow with material locally. There are no
 *      material collections.
 *   4. An unmapped construction slug falls through to the all-products
 *      query (today's behaviour).
 *
 * COLLECTION_ROUTING_ENABLED was flipped to true on 2026-11-20 after the
 * mapped collections were verified live through the Storefront API (all-rugs,
 * hand-knotted, hand-tufted, hand-woven) — see
 * .agents/tasks/shop-favourites-investigation/verification-report.md.
 */

/** Master switch for collection routing. Flip to true only after the mapped collections are populated and tested. */
export const COLLECTION_ROUTING_ENABLED = true;

/**
 * Shop All source: a dedicated Shopify collection containing the entire
 * storefront catalogue, manually ordered with the overall favourites first.
 * Leave empty to keep the all-products query for Shop All. When set but the
 * collection is missing in Shopify, /shop shows a configuration error (it
 * never silently falls back and never shows an empty catalogue as if it were
 * complete).
 */
export const SHOP_ALL_COLLECTION = 'all-rugs';

/**
 * Construction filter slug -> Shopify collection handle. The handles are the
 * REAL handles of existing suitable collections; they do not need to match
 * the filter slugs. Uncomment and fill each entry once that collection
 * exists, contains ALL of the category's products (not just favourites), and
 * is manually ordered favourites-first.
 *
 * Asymmetry (intentional): an unmapped construction slug silently falls
 * through to the all-products query (a slug may simply not be mapped yet —
 * today's behaviour), whereas a non-empty SHOP_ALL_COLLECTION that is missing
 * in Shopify is treated as a configuration error. The shop-all handle is
 * deliberate configuration; an empty map entry is not.
 *
 * Slugs come from the Construction column of SHOP_MENU (src/lib/shop-menu.ts).
 */
export const CONSTRUCTION_COLLECTION_MAP: Record<string, string> = {
  'hand-knotted': 'hand-knotted',
  'hand-tufted': 'hand-tufted',
  'hand-woven': 'hand-woven',
  // BLOCKERS (verified 2026-11-20 via Storefront API, see
  // .agents/tasks/shop-favourites-investigation/verification-report.md):
  // 'flatweave' and 'handloom' exist as collections but contain ZERO products,
  // and the store has no flatweave/handloom products at all. Unmapped slugs
  // fall through to the all-products query with local construction
  // filtering (today's behaviour, zero matches), which is correct while the
  // categories are empty. Uncomment each entry once the store actually has
  // products in that construction.
  // 'flatweave': 'flatweave',
  // 'handloom': 'handloom'
};

/** Which product source /shop should query for the current filter set. */
export type ShopProductSource =
  | { kind: 'named' }
  | { kind: 'construction'; handle: string }
  | { kind: 'shop-all'; handle: string }
  | { kind: 'all-products' };

/**
 * Resolve the /shop product source for the current filters. Returns null when
 * collection routing is disabled — the caller then keeps today's behaviour
 * byte-for-byte.
 *
 * Precedence: named collection > construction mapping > shop-all >
 * all-products. A construction slug without a mapping resolves to
 * all-products (local filtering over the full catalogue, today's behaviour).
 * Material-only filters never get their own collection; they land on
 * shop-all/all-products and narrow locally.
 */
export function resolveShopProductSource(filters: {
  collection?: string;
  construction?: string;
}): ShopProductSource | null {
  if (!COLLECTION_ROUTING_ENABLED) return null;

  // Named collection param (Area Rugs column) takes precedence; construction
  // and material narrow that collection locally, never a broader source.
  if (filters.collection) {
    return { kind: 'named' };
  }

  if (filters.construction) {
    const handle = CONSTRUCTION_COLLECTION_MAP[filters.construction];
    return handle ? { kind: 'construction', handle } : { kind: 'all-products' };
  }

  if (SHOP_ALL_COLLECTION) {
    return { kind: 'shop-all', handle: SHOP_ALL_COLLECTION };
  }

  return { kind: 'all-products' };
}
