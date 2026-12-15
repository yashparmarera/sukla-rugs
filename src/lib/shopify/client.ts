import { createStorefrontApiClient } from '@shopify/storefront-api-client';
import { Collection, Product, Cart, CartItem, ProductImage, ProductVariant } from '@/types';
import { getProductQuery, getProductsQuery, getCollectionProductsQuery, getProductsByIdsQuery } from './queries/product';
import { getCollectionQuery, getCollectionsQuery } from './queries/collection';
import { getSearchQuery } from './queries/search';
import { createCartMutation, addToCartMutation, updateCartMutation, removeFromCartMutation, getCartQuery } from './mutations/cart';
import { MOCK_COLLECTIONS, MOCK_PRODUCTS } from './mock-data';
import type { LocalizedCountry } from '@/lib/localization';
import { parseMetafieldValues } from '@/lib/shop-filters';

const storeDomain = process.env.SHOPIFY_STORE_DOMAIN || 'vt0dch-hg.myshopify.com';
const privateAccessToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const publicAccessToken = process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN;
const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION || '2026-07';

export const shopifyClient = typeof window === 'undefined'
  ? createStorefrontApiClient({
      storeDomain,
      apiVersion,
      ...(privateAccessToken ? { privateAccessToken } : { publicAccessToken: publicAccessToken || '' })
    })
  : (null as any);

/* ==========================================
   GRAPHQL FETCH WRAPPER WITH ERROR HANDLING
   ========================================== */

/*
 * CACHING FINDING (verified against node_modules/next/dist/docs/01-app/02-guides/
 * caching-without-cache-components.md, Next 16.3.6):
 *
 *   "By default, fetch requests are not cached. You can cache individual
 *   requests by setting the cache option to 'force-cache'."
 *
 * `createStorefrontApiClient` is constructed with the default (global) fetch
 * and no cache options, so every Storefront API request made through it is
 * uncached at request time. The /shop page is `dynamic = 'force-dynamic'`,
 * which forces request-time rendering (equivalent to no-store on every
 * fetch). Therefore Shopify admin ordering changes are visible on the next
 * page load — there is no revalidation window to work around.
 *
 * The `cache` and `tags` parameters accepted below are dead code: they are
 * never forwarded to `shopifyClient.request`. They must STAY unwired —
 * wiring them up would opt responses into caching and break the freshness
 * guarantee above. No cache configuration is changed by the collection
 * routing work.
 */
export async function shopifyFetch<T>({
  query,
  variables = {},
  cache = 'force-cache',
  tags
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  tags?: string[];
}): Promise<T | null> {
  if (typeof window !== 'undefined' || !shopifyClient) {
    return null;
  }

  try {
    const response = await shopifyClient.request(query, {
      variables
    });

    if (response.errors) {
      console.error('[Shopify Storefront API Errors]', response.errors);
      return null;
    }

    return response.data as T;
  } catch (error) {
    console.error('[Shopify Storefront Fetch Exception]', error);
    return null;
  }
}

/**
 * Strict variant of shopifyFetch: identical request behaviour, but any
 * transport failure or GraphQL error set RE-THROWS after logging instead of
 * returning null. Used by the paginated product fetches, where returning
 * null is indistinguishable from "no products" and a partial catalogue must
 * never be presented as complete.
 *
 * FAILURE-MODE DECISION (recorded, intended): a thrown transport failure
 * propagates out of getProducts to the page. Neither /shop nor
 * products/[handle] has an error.tsx boundary, so the shopper sees Next's
 * default 500 error page. This is the approved design's "loud failure": the
 * previous behaviour (silently rendering MOCK_PRODUCTS during an outage) was
 * rejected. If a friendlier failure page is wanted later, add an error.tsx
 * boundary under src/app/shop/ — that is a UX decision for the store owner,
 * not part of this change.
 */
async function shopifyFetchOrThrow<T>({
  query,
  variables = {}
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T> {
  if (typeof window !== 'undefined' || !shopifyClient) {
    throw new Error('Shopify Storefront client is unavailable on the client side.');
  }

  const response = await shopifyClient.request(query, {
    variables
  });

  if (response.errors) {
    console.error('[Shopify Storefront API Errors]', response.errors);
    throw new Error('Shopify Storefront API returned errors.');
  }

  return response.data as T;
}

/* ==========================================
   PAGINATED PRODUCT FETCHES
   ========================================== */

/** Most products the Storefront API returns per page. */
const MAX_PRODUCTS_PER_PAGE = 250;
/** Defensive cap on cursor pages so a broken cursor cannot loop forever. */
const MAX_PRODUCT_PAGES = 50;

interface ProductConnection {
  edges?: Array<{ node: any }>;
  pageInfo?: { hasNextPage: boolean; endCursor?: string | null };
}

/**
 * Shared cursor loop for the two product connections. Walks pages with
 * `after: endCursor` while `pageInfo.hasNextPage` is true, accumulating
 * `edges` in strict arrival order (order preservation is the whole point —
 * never sort, never de-duplicate). Throws on any fetch failure so a partial
 * catalogue is never silently returned.
 *
 * `limit` is the cap the caller asked for (also the page size). When
 * `complete` is true (opt-in, used by /shop, whose local filtering is only
 * correct over the complete source list) the loop keeps paginating past
 * `limit` until `hasNextPage` is false. Callers that did NOT opt into
 * completeness get exactly one page, sized by their `limit` (default 25) —
 * today's capped behaviour for the home page, PDP suggestions, find-your-rug
 * groups, style tiles and the collections pages. A no-limit caller therefore
 * never pages the whole catalogue.
 */
async function paginateProductConnection(
  fetchPage: (cursor: string | null) => Promise<ProductConnection | null>,
  { complete = false }: { complete?: boolean }
): Promise<any[]> {
  const nodes: any[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < MAX_PRODUCT_PAGES; page++) {
    const connection = await fetchPage(cursor);
    for (const edge of connection?.edges ?? []) nodes.push(edge.node);

    if (!connection?.pageInfo?.hasNextPage) return nodes;

    // Single page for non-complete callers, capped at their limit (the page
    // size above). Only `complete: true` follows the cursor further.
    if (!complete) return nodes;

    const next = connection.pageInfo.endCursor ?? null;
    if (!next) {
      throw new Error('Shopify pagination reported hasNextPage without an endCursor.');
    }
    cursor = next;
  }

  throw new Error(
    `Shopify product pagination exceeded ${MAX_PRODUCT_PAGES} pages; aborting rather than presenting a partial catalogue.`
  );
}

/**
 * Fetch the store's products (optionally filtered by a `query` string),
 * paginating until the result is complete. See paginateProductConnection
 * for the complete/limit contract.
 */
async function fetchAllProducts(variables: {
  query?: string;
  country: string;
  language: string;
  complete?: boolean;
  limit?: number;
}): Promise<Product[]> {
  // Page size = the caller's limit, defaulting to 25 — a non-complete
  // caller gets exactly one page of this size (today's capped behaviour).
  const pageSize = Math.min(variables.limit || 25, MAX_PRODUCTS_PER_PAGE);
  const nodes = await paginateProductConnection(
    async (cursor) => {
      const data = await shopifyFetchOrThrow<{ products?: ProductConnection }>({
        query: getProductsQuery,
        variables: {
          first: pageSize,
          after: cursor,
          query: variables.query,
          country: variables.country,
          language: variables.language
        }
      });
      return data?.products ?? null;
    },
    { complete: variables.complete }
  );
  return nodes.map(reshapeProduct);
}

/**
 * Fetch a collection's products, paginating until the result is complete.
 * Always requests the collection's admin-configured order explicitly:
 * sortKey COLLECTION_DEFAULT, reverse false (the Storefront API already
 * defaults to this; stating it locks the manual favourites-first order in).
 * Returns `{ collection: null, products: [] }` when the handle does not
 * resolve to a collection — the caller decides whether that is a
 * configuration error (collection routing) or a fall-through (getProducts).
 */
async function fetchCollectionProducts(
  handle: string,
  variables: { country: string; language: string; complete?: boolean; limit?: number }
): Promise<{ collection: any; products: Product[] }> {
  // Page size = the caller's limit, defaulting to 25 — a non-complete
  // caller gets exactly one page of this size (today's capped behaviour).
  const pageSize = Math.min(variables.limit || 25, MAX_PRODUCTS_PER_PAGE);
  let collectionNode: any = null;

  const nodes = await paginateProductConnection(
    async (cursor) => {
      const data = await shopifyFetchOrThrow<{ collection?: { products?: ProductConnection } | null }>({
        query: getCollectionProductsQuery,
        variables: {
          handle,
          first: pageSize,
          after: cursor,
          sortKey: 'COLLECTION_DEFAULT',
          reverse: false,
          country: variables.country,
          language: variables.language
        }
      });
      collectionNode = data?.collection ?? null;
      return data?.collection?.products ?? null;
    },
    { complete: variables.complete }
  );

  return { collection: collectionNode, products: nodes.map(reshapeProduct) };
}

/* ==========================================
   DATA TRANSFORMERS (SHOPIFY GRAPHQL TO DOMAIN)
   ========================================== */

function reshapeImage(imageNode: any): ProductImage {
  if (!imageNode) {
    return {
      id: 'placeholder-img',
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
      altText: 'SUKLA RUGS Handcrafted Textile'
    };
  }
  return {
    id: imageNode.id || 'img-' + Math.random().toString(36).substring(2),
    url: imageNode.url,
    // Empty when Shopify has no alt text, so each component falls back to its own
    // title (product, collection or article) instead of one generic phrase.
    altText: imageNode.altText || '',
    width: imageNode.width,
    height: imageNode.height
  };
}

function reshapeProduct(productNode: any): Product {
  const images: ProductImage[] = productNode.images?.edges?.map((e: any) => reshapeImage(e.node)) || [];
  const featuredImage = reshapeImage(productNode.featuredImage || images[0]);
  
  const variants: ProductVariant[] = productNode.variants?.edges?.map((e: any) => {
    const node = e.node;
    return {
      id: node.id,
      title: node.title,
      price: node.price || { amount: '0.00', currencyCode: 'USD' },
      compareAtPrice: node.compareAtPrice,
      availableForSale: node.availableForSale ?? true,
      selectedOptions: node.selectedOptions || [],
      image: reshapeImage(node.image || featuredImage),
      sku: node.sku,
      weight: typeof node.weight === 'number' ? node.weight : undefined,
      weightUnit: node.weightUnit || undefined
    };
  }) || [];

  const collectionNode = productNode.collections?.edges?.[0]?.node;
  const collectionEdges: { node?: { title?: string; handle?: string } }[] = productNode.collections?.edges ?? [];
  const collections: { title: string; handle: string }[] = [];
  for (const { node } of collectionEdges) {
    if (node?.title && node.handle) collections.push({ title: node.title, handle: node.handle });
  }

  return {
    id: productNode.id,
    handle: productNode.handle,
    title: productNode.title,
    description: productNode.description || '',
    descriptionHtml: productNode.descriptionHtml,
    seo:
      productNode.seo?.title || productNode.seo?.description
        ? {
            title: productNode.seo.title || undefined,
            description: productNode.seo.description || undefined
          }
        : undefined,
    productType: productNode.productType || undefined,
    collection: {
      title: collectionNode?.title || '',
      handle: collectionNode?.handle || '',
      accentColor: getCollectionAccentColor(collectionNode?.handle || '')
    },
    collections: collections.length > 0 ? collections : undefined,
    priceRange: productNode.priceRange || {
      minVariantPrice: variants[0]?.price || { amount: '1200.00', currencyCode: 'USD' },
      maxVariantPrice: variants[variants.length - 1]?.price || { amount: '3800.00', currencyCode: 'USD' }
    },
    featuredImage,
    images: images.length > 0 ? images : [featuredImage],
    variants,
    options: productNode.options || [],
    metafields: {
      // Only real store values. Missing metafields stay undefined so the UI
      // can omit the row instead of presenting an invented specification.
      technique: productNode.technique?.value || undefined,
      material: productNode.material?.value || undefined,
      color_family: productNode.color_family?.value || undefined,
      origin_region: productNode.origin_region?.value || undefined,
      care_instructions: productNode.care_instructions?.value || undefined,
      pile_height: productNode.pile_height?.value || undefined,
      weight: productNode.weight?.value || undefined,
      knots_per_sq_inch: productNode.knots_per_sq_inch?.value || undefined,
      craft_duration: productNode.craft_duration?.value || undefined,
      product_story: productNode.product_story?.value || undefined,
      short_description: productNode.short_description?.value || undefined,
      style: productNode.style?.value || undefined,
      room: productNode.room?.value || undefined,
      shape: productNode.shape?.value || undefined,
      construction: productNode.construction?.value || undefined,
      // List metafields (palette, and style/room/material when defined as lists)
      // arrive as JSON array strings and are kept raw; shop-filters.ts parses them.
      palette: productNode.palette?.value || undefined,
      // Boolean metafield value is the string "true" or "false".
      premium: productNode.premium?.value || undefined,
      rug_format: productNode.rug_format?.value || undefined
    },
    tags: productNode.tags || [],
    availableForSale: productNode.availableForSale ?? true,
    createdAt: productNode.createdAt || '2026-01-01'
  };
}

function reshapeCollection(collectionNode: any): Collection {
  return {
    id: collectionNode.id,
    handle: collectionNode.handle,
    title: collectionNode.title,
    description: collectionNode.description || 'Authentic handcrafted rugs from Bhadohi, Uttar Pradesh, India.',
    image: reshapeImage(collectionNode.image),
    accentColor: getCollectionAccentColor(collectionNode.handle),
    productCount: 4,
    heroTagline: 'Handcrafted luxury derived from centuries of weaving mastery.'
  };
}

function getCollectionAccentColor(handle: string): string {
  const map: Record<string, string> = {
    'hand-knotted-oushak': '#9E3324',
    'persian-hand-tufted': '#3C4149',
    'modern-hand-tufted': '#45461D',
    'hand-woven-rugs': '#A48C94',
    'the-artisan-loop-collection': '#49201B',
    'hand-woven-jute': '#3F9196'
  };
  return map[handle] || '#BC8A5A';
}

function reshapeCart(cartNode: any): Cart {
  if (!cartNode) {
    return {
      id: 'cart-empty',
      checkoutUrl: 'https://checkout.shopify.com',
      totalQuantity: 0,
      lines: [],
      cost: {
        subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalAmount: { amount: '0.00', currencyCode: 'USD' }
      }
    };
  }

  const lines: CartItem[] = cartNode.lines?.edges?.map((e: any) => {
    const node = e.node;
    const merch = node.merchandise;
    return {
      id: node.id,
      quantity: node.quantity,
      cost: node.cost,
      merchandise: {
        id: merch.id,
        title: merch.title,
        price: merch.price,
        selectedOptions: merch.selectedOptions || [],
        product: {
          id: merch.product?.id || '',
          handle: merch.product?.handle || '',
          title: merch.product?.title || '',
          featuredImage: reshapeImage(merch.product?.featuredImage),
          collection: {
            title: merch.product?.collections?.edges?.[0]?.node?.title || 'Handcrafted'
          }
        }
      }
    };
  }) || [];

  return {
    id: cartNode.id,
    checkoutUrl: cartNode.checkoutUrl || 'https://checkout.shopify.com',
    totalQuantity: cartNode.totalQuantity || 0,
    lines,
    cost: cartNode.cost || {
      subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
      totalAmount: { amount: '0.00', currencyCode: 'USD' }
    }
  };
}

/* ==========================================
   PUBLIC API SERVICE METHODS
   ========================================== */

export async function getProducts(options?: {
  collection?: string;
  material?: string;
  color?: string;
  construction?: string;
  room?: string;
  query?: string;
  sortBy?: string;
  limit?: number;
  country?: string;
  language?: string;
  /**
   * Opt-in: when the collection handle does not exist or is empty, return []
   * instead of falling through to the unfiltered product list. Used by the
   * /shop mega menu so it never presents unrelated products as a match.
   */
  strictCollection?: boolean;
  /**
   * Opt-in completeness: paginate past `limit` until the Storefront API
   * reports hasNextPage: false, so local filtering runs over the entire
   * source list. Required by /shop, whose filter results are only complete
   * over the full catalogue. A fetch failure throws — a partial catalogue is
   * never returned silently.
   */
  complete?: boolean;
}): Promise<Product[]> {
  const country = options?.country || 'US';
  const language = options?.language || 'EN';

  // If query is for a specific collection handle
  if (options?.collection && options.collection !== 'all') {
    const { collection, products: collectionProducts } = await fetchCollectionProducts(options.collection, {
      country,
      language,
      complete: options.complete,
      limit: options.limit
    });

    if (collection && collectionProducts.length) {
      const capped = !options.complete && options.limit ? collectionProducts.slice(0, options.limit) : collectionProducts;
      return filterAndSortProducts(capped, options);
    }

    if (options.strictCollection) {
      return [];
    }
    // Missing or empty collection without strictCollection: fall through to
    // the general query, exactly as before.
  }

  // General products query
  const allProducts = await fetchAllProducts({
    query: options?.query,
    country,
    language,
    complete: options?.complete,
    limit: options?.limit
  });

  if (allProducts.length) {
    const capped = !options?.complete && options?.limit ? allProducts.slice(0, options.limit) : allProducts;
    return filterAndSortProducts(capped, options);
  }

  // Fallback gracefully if live store has 0 products in draft state
  let fallback = filterAndSortProducts(MOCK_PRODUCTS, options);
  if (options?.limit) fallback = fallback.slice(0, options.limit);
  return fallback;
}

/**
 * Fetch a collection mapped by collection routing (construction collections,
 * the shop-all collection) in its admin-configured manual order
 * (COLLECTION_DEFAULT, reverse false), fully paginated.
 *
 * A collection that exists but contains no products is `ok` with an empty
 * list (a valid zero-result state). A handle that does not resolve is
 * `missing-collection` — a configuration error the caller must surface, never
 * something to fall back from by showing unrelated products. Transport
 * failures are `fetch-error` (the exception is already logged); the caller
 * must not present a partial catalogue as complete.
 */
export async function getRoutedCollectionProducts(
  handle: string,
  options?: { country?: string; language?: string }
): Promise<
  | { status: 'ok'; products: Product[] }
  | { status: 'missing-collection' }
  | { status: 'fetch-error' }
> {
  try {
    const { collection, products } = await fetchCollectionProducts(handle, {
      country: options?.country || 'US',
      language: options?.language || 'EN',
      // Page size parity with /shop (250, the Storefront API max): without a
      // limit the routed fetch would page a large collection 25 products at
      // a time. Completeness is unaffected — the loop still runs to
      // hasNextPage: false.
      limit: 250,
      complete: true
    });

    if (!collection) {
      console.error(
        `Collection routing: collection '${handle}' not found in Shopify. Check CONSTRUCTION_COLLECTION_MAP / STYLE_COLLECTION_MAP in src/lib/collection-routing.ts.`
      );
      return { status: 'missing-collection' };
    }

    return { status: 'ok', products };
  } catch (error) {
    console.error(`[Collection Routing Fetch Failure: ${handle}]`, error);
    return { status: 'fetch-error' };
  }
}

export function filterAndSortProducts(products: Product[], options?: any): Product[] {
  let result = [...products];

  if (options?.material && options.material !== 'all') {
    const mat = options.material.toLowerCase();
    result = result.filter(
      (p) => p.metafields.material?.toLowerCase().includes(mat) || p.tags.some((t) => t.toLowerCase().includes(mat))
    );
  }

  if (options?.color && options.color !== 'all') {
    const col = options.color.toLowerCase();
    result = result.filter(
      (p) =>
        p.metafields.color_family?.toLowerCase().includes(col) ||
        parseMetafieldValues(p.metafields.palette).some((v) => v.toLowerCase().includes(col)) ||
        p.tags.some((t) => t.toLowerCase().includes(col))
    );
  }

  if (options?.construction && options.construction !== 'all') {
    const con = options.construction.toLowerCase();
    result = result.filter(
      (p) =>
        p.metafields.construction?.toLowerCase().includes(con) ||
        p.metafields.technique?.toLowerCase().includes(con) ||
        p.tags.some((t) => t.toLowerCase().includes(con))
    );
  }

  if (options?.room && options.room !== 'all') {
    const rm = options.room.toLowerCase();
    result = result.filter((p) => p.tags.some((t) => t.toLowerCase().includes(rm)));
  }

  if (options?.sortBy) {
    if (options.sortBy === 'price-asc') {
      result.sort((a, b) => parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount));
    } else if (options.sortBy === 'price-desc') {
      result.sort((a, b) => parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount));
    } else if (options.sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  return result;
}

export async function getProductByHandle(
  handle: string,
  options?: { country?: string; language?: string }
): Promise<Product | null> {
  const res = await shopifyFetch<any>({
    query: getProductQuery,
    variables: {
      handle,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.product) {
    return reshapeProduct(res.product);
  }

  // Check fallback mock catalog if handle matches
  const mockMatch = MOCK_PRODUCTS.find((p) => p.handle === handle);
  return mockMatch || null;
}

/**
 * Current data for a set of products, fetched in one batched request by GID.
 * Ids that do not resolve to a visible product (deleted, unpublished) are
 * omitted. Returns null when the Storefront API is unavailable so callers can
 * tell "no such products" from "could not load". Never falls back to mock data.
 */
export async function getProductsByIds(
  ids: string[],
  options?: { country?: string; language?: string }
): Promise<Product[] | null> {
  if (ids.length === 0) return [];

  const res = await shopifyFetch<{ nodes?: Array<{ id?: string; handle?: string } | null> }>({
    query: getProductsByIdsQuery,
    variables: {
      ids,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (!res?.nodes) return null;

  const byId = new Map<string, Product>();
  for (const node of res.nodes) {
    if (node?.id && node.handle) byId.set(node.id, reshapeProduct(node));
  }
  // Keep the order of the requested ids.
  return ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
}

/**
 * Countries (and the currency Shopify sells in for each) that the store's
 * Markets configuration makes available. Returns an empty list on any error.
 */
export async function getAvailableCountries(): Promise<LocalizedCountry[]> {
  const res = await shopifyFetch<{ localization?: { availableCountries?: LocalizedCountry[] } }>({
    query: `
      query getAvailableCountries {
        localization {
          availableCountries {
            isoCode
            name
            currency { isoCode symbol }
          }
        }
      }
    `
  });

  const countries: LocalizedCountry[] = res?.localization?.availableCountries ?? [];
  return countries
    .filter((c) => c?.isoCode && c?.name && c?.currency?.isoCode)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Current prices for a set of variants, in the context of a country. Used to
 * reprice the cart when the shopper changes country. Unknown ids are omitted.
 */
export async function getVariantPrices(
  variantIds: string[],
  options?: { country?: string }
): Promise<Record<string, { amount: string; currencyCode: string }>> {
  if (variantIds.length === 0) return {};

  const res = await shopifyFetch<{
    nodes?: Array<{ id?: string; price?: { amount: string; currencyCode: string } } | null>;
  }>({
    query: `
      query getVariantPrices($ids: [ID!]!, $country: CountryCode) @inContext(country: $country) {
        nodes(ids: $ids) {
          ... on ProductVariant {
            id
            price { amount currencyCode }
          }
        }
      }
    `,
    variables: { ids: variantIds, country: options?.country || 'US' }
  });

  const prices: Record<string, { amount: string; currencyCode: string }> = {};
  for (const node of res?.nodes ?? []) {
    if (node?.id && node?.price) prices[node.id] = node.price;
  }
  return prices;
}

export interface StorePolicyLink {
  title: string;
  url: string;
}

/**
 * Returns the store's real shipping and refund policies, when they are
 * configured in Shopify. Nothing is invented: an unset policy is simply
 * omitted, and any API error yields an empty list.
 */
export async function getStorePolicies(): Promise<StorePolicyLink[]> {
  const res = await shopifyFetch<{
    shop?: { shippingPolicy?: StorePolicyLink | null; refundPolicy?: StorePolicyLink | null };
  }>({
    query: `
      query getStorePolicies {
        shop {
          shippingPolicy { title url }
          refundPolicy { title url }
        }
      }
    `
  });

  const policies = [res?.shop?.shippingPolicy, res?.shop?.refundPolicy];
  return policies.filter((p): p is StorePolicyLink => Boolean(p?.title && p?.url));
}

export async function getCollections(options?: { country?: string; language?: string }): Promise<Collection[]> {
  const res = await shopifyFetch<any>({
    query: getCollectionsQuery,
    variables: {
      first: 20,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.collections?.edges?.length) {
    return res.collections.edges.map((e: any) => reshapeCollection(e.node));
  }

  return MOCK_COLLECTIONS;
}

export async function getCollectionByHandle(
  handle: string,
  options?: { country?: string; language?: string }
): Promise<Collection | null> {
  const res = await shopifyFetch<any>({
    query: getCollectionQuery,
    variables: {
      handle,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.collection) {
    return reshapeCollection(res.collection);
  }

  const mock = MOCK_COLLECTIONS.find((c) => c.handle === handle);
  return mock || null;
}

export async function searchProducts(
  query: string,
  options?: { country?: string; language?: string }
): Promise<Product[]> {
  return getProducts({ query, ...options });
}

/* ==========================================
   STOREFRONT SEARCH (header search modal)
   ========================================== */

/** Thumbnail for a search suggestion row. `null` when the product has no image. */
export interface SearchSuggestionImage {
  url: string;
  altText: string;
}

/** Slim product shape for suggestion rows: enough for a row, nothing more. */
export interface SearchSuggestionProduct {
  id: string;
  handle: string;
  title: string;
  image: SearchSuggestionImage | null;
  /** Minimum variant price, already resolved for the requested country. */
  price: { amount: string; currencyCode: string };
}

export interface SearchSuggestionCollection {
  title: string;
  handle: string;
}

export interface SearchSuggestionArticle {
  title: string;
  handle: string;
}

export interface StorefrontSearchResults {
  products: SearchSuggestionProduct[];
  collections: SearchSuggestionCollection[];
  articles: SearchSuggestionArticle[];
}

/** Products shown per search; collections and articles are capped after mapping. */
const MAX_SEARCH_PRODUCTS = 8;
const MAX_SEARCH_COLLECTIONS = 5;
const MAX_SEARCH_ARTICLES = 5;

/** One node of the Storefront `search` connection (Product or Article). */
interface SearchNode {
  __typename?: string;
  id?: string;
  handle?: string;
  title?: string;
  featuredImage?: { url?: string; altText?: string | null } | null;
  priceRange?: { minVariantPrice?: { amount?: string; currencyCode?: string } } | null;
}

/** Raw shape of {@link getSearchQuery}. */
interface SearchQueryData {
  search?: { edges?: Array<{ node?: SearchNode | null }> };
  collections?: { edges?: Array<{ node?: { title?: string; handle?: string } | null }> };
}

/**
 * Live search suggestions from the Storefront API `search(query:)` connection
 * plus matching collections, priced for the requested country. Returns null
 * when the Storefront API is unavailable so the route can answer 502 — this
 * path never falls back to mock catalog data.
 */
export async function searchStorefront(
  query: string,
  options?: { country?: string; language?: string }
): Promise<StorefrontSearchResults | null> {
  const res = await shopifyFetch<SearchQueryData>({
    query: getSearchQuery,
    variables: {
      query,
      first: 12,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (!res?.search) return null;

  const products: SearchSuggestionProduct[] = [];
  const articles: SearchSuggestionArticle[] = [];
  for (const edge of res.search.edges ?? []) {
    const node = edge?.node;
    if (!node?.handle || !node.title) continue;

    if (node.__typename === 'Article') {
      articles.push({ title: node.title, handle: node.handle });
      continue;
    }

    // Only nodes with a price range are products; Article nodes never have one.
    const price = node.priceRange?.minVariantPrice;
    if (!price?.amount || !price.currencyCode) continue;
    products.push({
      id: node.id || `gid://shopify/Product/${node.handle}`,
      handle: node.handle,
      title: node.title,
      image:
        node.featuredImage?.url
          ? { url: node.featuredImage.url, altText: node.featuredImage.altText || '' }
          : null,
      price: { amount: price.amount, currencyCode: price.currencyCode }
    });
  }

  const collections: SearchSuggestionCollection[] = [];
  for (const edge of res.collections?.edges ?? []) {
    const node = edge?.node;
    if (node?.title && node.handle) collections.push({ title: node.title, handle: node.handle });
  }

  return {
    products: products.slice(0, MAX_SEARCH_PRODUCTS),
    collections: collections.slice(0, MAX_SEARCH_COLLECTIONS),
    articles: articles.slice(0, MAX_SEARCH_ARTICLES)
  };
}

/* ==========================================
   SHOPIFY CART API OPERATIONS
   ========================================== */

const CART_STORAGE_KEY = 'sukla_shopify_cart_id';

export async function createCart(
  lineItems: Array<{ merchandiseId: string; quantity: number }> = [],
  options?: { country?: string; language?: string }
): Promise<Cart> {
  const res = await shopifyFetch<any>({
    query: createCartMutation,
    variables: {
      lineItems: lineItems.map((item) => ({
        merchandiseId: item.merchandiseId,
        quantity: item.quantity
      })),
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.cartCreate?.userErrors?.length) {
    console.warn('[Shopify Cart UserErrors]', res.cartCreate.userErrors);
  }

  if (res?.cartCreate?.cart) {
    const cart = reshapeCart(res.cartCreate.cart);
    saveCartId(cart.id);
    return cart;
  }

  return getLocalCart();
}

export async function getCart(
  cartId?: string,
  options?: { country?: string; language?: string }
): Promise<Cart> {
  const targetId = cartId || getSavedCartId();
  if (!targetId) {
    return createCart([], options);
  }

  const res = await shopifyFetch<any>({
    query: getCartQuery,
    variables: {
      cartId: targetId,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.cart) {
    return reshapeCart(res.cart);
  }

  return createCart([], options);
}

export async function addToCart(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>,
  options?: { country?: string; language?: string }
): Promise<Cart> {
  const res = await shopifyFetch<any>({
    query: addToCartMutation,
    variables: {
      cartId,
      lines: lines.map((l) => ({
        merchandiseId: l.merchandiseId,
        quantity: l.quantity
      })),
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.cartLinesAdd?.cart) {
    const cart = reshapeCart(res.cartLinesAdd.cart);
    saveCartId(cart.id);
    notifyCartUpdate(cart);
    return cart;
  }

  return getLocalCart();
}

export async function updateCart(
  cartId: string,
  lines: Array<{ id: string; merchandiseId: string; quantity: number }>,
  options?: { country?: string; language?: string }
): Promise<Cart> {
  const res = await shopifyFetch<any>({
    query: updateCartMutation,
    variables: {
      cartId,
      lines: lines.map((l) => ({
        id: l.id,
        merchandiseId: l.merchandiseId,
        quantity: l.quantity
      })),
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.cartLinesUpdate?.cart) {
    const cart = reshapeCart(res.cartLinesUpdate.cart);
    notifyCartUpdate(cart);
    return cart;
  }

  return getLocalCart();
}

export async function removeFromCart(
  cartId: string,
  lineIds: string[],
  options?: { country?: string; language?: string }
): Promise<Cart> {
  const res = await shopifyFetch<any>({
    query: removeFromCartMutation,
    variables: {
      cartId,
      lineIds,
      country: options?.country || 'US',
      language: options?.language || 'EN'
    }
  });

  if (res?.cartLinesRemove?.cart) {
    const cart = reshapeCart(res.cartLinesRemove.cart);
    notifyCartUpdate(cart);
    return cart;
  }

  return getLocalCart();
}

/* Local Cart Helper Utilities for Reactive UI */

function getSavedCartId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CART_STORAGE_KEY);
}

function saveCartId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_STORAGE_KEY, id);
}

function notifyCartUpdate(cart: Cart): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('sukla:cart-updated', { detail: cart }));
}

// Local Cart fallback when client side requires immediate responsive offline updates
export function getLocalCart(): Cart {
  if (typeof window === 'undefined') {
    return {
      id: 'cart-ssr',
      checkoutUrl: 'https://checkout.shopify.com',
      totalQuantity: 0,
      lines: [],
      cost: {
        subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalAmount: { amount: '0.00', currencyCode: 'USD' }
      }
    };
  }

  try {
    const raw = localStorage.getItem('sukla_cart_v1');
    if (!raw) {
      const emptyCart: Cart = {
        id: 'cart-' + Math.random().toString(36).substring(2, 9),
        checkoutUrl: 'https://checkout.shopify.com',
        totalQuantity: 0,
        lines: [],
        cost: {
          subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
          totalAmount: { amount: '0.00', currencyCode: 'USD' }
        }
      };
      localStorage.setItem('sukla_cart_v1', JSON.stringify(emptyCart));
      return emptyCart;
    }
    return JSON.parse(raw);
  } catch (e) {
    return {
      id: 'cart-fallback',
      checkoutUrl: 'https://checkout.shopify.com',
      totalQuantity: 0,
      lines: [],
      cost: {
        subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalAmount: { amount: '0.00', currencyCode: 'USD' }
      }
    };
  }
}

export function addToLocalCart(product: Product, variantId?: string, quantity: number = 1): Cart {
  const currentCart = getLocalCart();
  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];

  const existingLineIndex = currentCart.lines.findIndex((l) => l.merchandise.id === variant.id);

  if (existingLineIndex > -1) {
    currentCart.lines[existingLineIndex].quantity += quantity;
    currentCart.lines[existingLineIndex].cost.totalAmount.amount = (
      currentCart.lines[existingLineIndex].quantity * parseFloat(variant.price.amount)
    ).toFixed(2);
  } else {
    const newLine: CartItem = {
      id: 'line-' + Math.random().toString(36).substring(2, 9),
      quantity,
      cost: {
        totalAmount: {
          amount: (parseFloat(variant.price.amount) * quantity).toFixed(2),
          currencyCode: variant.price.currencyCode
        }
      },
      merchandise: {
        id: variant.id,
        title: variant.title,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          featuredImage: product.featuredImage,
          collection: {
            title: product.collection.title
          }
        },
        price: variant.price,
        selectedOptions: variant.selectedOptions
      }
    };
    currentCart.lines.push(newLine);
  }

  // Recalculate totals
  let totalQty = 0;
  let subtotal = 0;

  currentCart.lines.forEach((line) => {
    totalQty += line.quantity;
    subtotal += parseFloat(line.merchandise.price.amount) * line.quantity;
  });

  currentCart.totalQuantity = totalQty;
  currentCart.cost = {
    subtotalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
    totalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' }
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem('sukla_cart_v1', JSON.stringify(currentCart));
    notifyCartUpdate(currentCart);
  }

  return currentCart;
}

export function updateLocalCartLine(lineId: string, quantity: number): Cart {
  const currentCart = getLocalCart();
  if (quantity <= 0) {
    currentCart.lines = currentCart.lines.filter((l) => l.id !== lineId);
  } else {
    const line = currentCart.lines.find((l) => l.id === lineId);
    if (line) {
      line.quantity = quantity;
      line.cost.totalAmount.amount = (quantity * parseFloat(line.merchandise.price.amount)).toFixed(2);
    }
  }

  let totalQty = 0;
  let subtotal = 0;
  currentCart.lines.forEach((line) => {
    totalQty += line.quantity;
    subtotal += parseFloat(line.merchandise.price.amount) * line.quantity;
  });

  currentCart.totalQuantity = totalQty;
  currentCart.cost = {
    subtotalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
    totalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' }
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem('sukla_cart_v1', JSON.stringify(currentCart));
    notifyCartUpdate(currentCart);
  }

  return currentCart;
}

export function removeFromLocalCartLine(lineId: string): Cart {
  return updateLocalCartLine(lineId, 0);
}
