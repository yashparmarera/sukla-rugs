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
 *   3. A style filter with a mapped collection (today only 'geometric')
 *      queries that curated collection; every other filter (material, color,
 *      room, construction) narrows it locally. The style key itself is
 *      excluded from local matching — the collection IS the style filter, so
 *      other catalogue products that merely carry Geometric-looking
 *      metafields/tags cannot bleed into the curated group. A mapped
 *      construction outranks a mapped style: construction stays the source
 *      and style narrows locally within it.
 *   4. Material-only filters keep the all-rugs order (shop-all collection, or
 *      the all-products query) and narrow with material locally. There are no
 *      material collections.
 *   5. An unmapped construction or style slug falls through to the shop-all /
 *      all-products query (today's behaviour).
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

/**
 * Style filter slug -> Shopify collection handle. The handle is the REAL
 * handle of the existing curated Shopify collection; it does not need to
 * match the filter slug. The mapped collection is the AUTHORITATIVE
 * membership for that style value — no keyword, tag, palette or product-type
 * union ever adds or removes products from it, and sukla.palette is never
 * authoritative for style sourcing. An existing-but-empty collection is a
 * valid empty result (zero products), never a fallback to the catalogue.
 *
 * 'geometric' -> 'geometric': the curated seven-product selection (Mandarin
 * Motif, Charcoal Bauhaus Irregular, Step-Stripe, Olive Vertical Grid, Blush
 * & Moss Step-Weave, Saffron Lattice, Terra-Sage Block — all Hand-Tufted
 * rugs). Other catalogue products with Geometric-style data must stay out of
 * this group even though local style matching would match them.
 */
export const STYLE_COLLECTION_MAP: Record<string, string> = {
  geometric: 'geometric'
};

/** Which product source /shop should query for the current filter set. */
export type ShopProductSource =
  | { kind: 'named' }
  | { kind: 'construction'; handle: string }
  | { kind: 'style'; handle: string }
  | { kind: 'shop-all'; handle: string }
  | { kind: 'all-products' };

/**
 * Resolve the /shop product source for the current filters. Returns null when
 * collection routing is disabled — the caller then keeps today's behaviour
 * byte-for-byte.
 *
 * Precedence: named collection > construction mapping > style mapping >
 * shop-all > all-products. A construction slug without a mapping falls
 * through to style mapping and then shop-all / all-products (local filtering
 * over the full catalogue, today's behaviour). A mapped construction
 * combined with a mapped style keeps construction as the source; style then
 * narrows locally inside that collection. Material-only filters never get
 * their own collection; they land on shop-all/all-products and narrow
 * locally.
 */
export function resolveShopProductSource(filters: {
  collection?: string;
  construction?: string;
  style?: string;
}): ShopProductSource | null {
  if (!COLLECTION_ROUTING_ENABLED) return null;

  // Named collection param (Area Rugs column) takes precedence; construction,
  // style and material narrow that collection locally, never a broader source.
  if (filters.collection) {
    return { kind: 'named' };
  }

  if (filters.construction) {
    const handle = CONSTRUCTION_COLLECTION_MAP[filters.construction];
    if (handle) return { kind: 'construction', handle };
    // Unmapped construction slug (flatweave / handloom): fall through — a
    // mapped style still resolves to its curated collection below, and the
    // construction then narrows locally over it.
  }

  if (filters.style) {
    const handle = STYLE_COLLECTION_MAP[filters.style];
    if (handle) return { kind: 'style', handle };
  }

  if (SHOP_ALL_COLLECTION) {
    return { kind: 'shop-all', handle: SHOP_ALL_COLLECTION };
  }

  return { kind: 'all-products' };
}
