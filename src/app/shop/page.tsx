import React, { Suspense } from 'react';
import Link from 'next/link';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { FilterBar } from '@/components/filters/FilterBar';
import { SortControl } from '@/components/filters/SortControl';
import { ProductCard } from '@/components/product/ProductCard';
import { ActiveFilterChips } from '@/components/filters/ActiveFilterChips';
import { getProducts, getRoutedCollectionProducts, filterAndSortProducts, getCollectionByHandle } from '@/lib/shopify/client';
import { getSelectedCountry } from '@/lib/localization.server';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { applyShopFilters, describeFilter, parseColorFilter, parseShopFilters, productMatchesFilter } from '@/lib/shop-filters';
import { isMenuCollection, SHOP_ROOT_HREF } from '@/lib/shop-menu';
import { resolveShopProductSource } from '@/lib/collection-routing';

interface ShopPageProps {
  searchParams: Promise<{
    collection?: string;
    material?: string;
    color?: string;
    construction?: string;
    room?: string;
    style?: string;
    sortBy?: string;
    show?: string;
  }>;
}

export const metadata = {
  title: 'Shop All Handcrafted Rugs | SUKLA RUGS',
  description: 'Browse our complete catalogue of handcrafted Indian rugs. Filter by collection, material, color family, room, and size. White-glove delivery worldwide.'
};

export const dynamic = 'force-dynamic';

/** Products revealed per page, and the most the Storefront API returns in one request. */
const PAGE_SIZE = 25;
const FETCH_LIMIT = 250;

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;

  const country = await getSelectedCountry();
  const filters = parseShopFilters(params);
  const menuCollection = filters.collection && isMenuCollection(filters.collection) ? filters.collection : undefined;

  // Collection routing (favourites-first ordering). resolveShopProductSource
  // returns null while COLLECTION_ROUTING_ENABLED is false, so the default
  // path below is byte-for-byte today's behaviour. Only 'construction',
  // 'style' and 'shop-all' sources take the routed branch; 'named' and
  // 'all-products' use the default path (named collections always keep
  // precedence — Runners + Hand-knotted filters within Runners, never a
  // broader source).
  const source = resolveShopProductSource({
    collection: filters.collection,
    construction: filters.construction,
    style: filters.style
  });

  // Distinguishes a mapped collection that is missing in Shopify (a
  // configuration error, surfaced with an admin-only banner) from a valid
  // collection whose local filters match zero products (a normal empty
  // state, no banner, no fallback to unrelated products).
  let configurationError = false;

  let products: Awaited<ReturnType<typeof getProducts>>;

  if (source && (source.kind === 'construction' || source.kind === 'style' || source.kind === 'shop-all')) {
    const routed = await getRoutedCollectionProducts(source.handle, { country });

    if (routed.status === 'fetch-error') {
      // A failed fetch must never present a partial catalogue as complete.
      throw new Error(
        `Failed to load collection '${source.handle}' from the Shopify Storefront API.`
      );
    }

    if (routed.status === 'missing-collection') {
      configurationError = true;
      products = [];
    } else {
      // Color filtering and explicit customer sorting (price/newest) run on the
      // SAME collection membership; only the ordering changes. 'featured'
      // (or absent) leaves the collection's manual favourites-first order.
      let routedProducts = filterAndSortProducts(routed.products, {
        color: params.color,
        sortBy: params.sortBy
      });

      // Each routed source drops the filter key(s) the collection itself
      // already expresses; every other filter narrows locally. A
      // construction source omits construction (style still narrows locally,
      // which is exactly the construction + style behaviour). A style source
      // omits style — the collection IS the style filter, so local style
      // matching must never re-run over its membership (other catalogue
      // products with Geometric-looking metafields/tags must not bleed in).
      // Shop-all keeps the full filter set (construction would not be set
      // there, but material-only stays on the all-rugs order with material
      // narrowing).
      const localFilters =
        source.kind === 'construction'
          ? { ...filters, construction: undefined }
          : source.kind === 'style'
            ? { ...filters, style: undefined }
            : filters;
      routedProducts = applyShopFilters(routedProducts, localFilters);

      products = routedProducts;
    }
  } else {
    // material / construction / room / style are matched below by the documented
    // helper in shop-filters.ts, so they are not passed to getProducts.
    // complete: true paginates past 250 until hasNextPage is false, so local
    // filtering runs over the entire source list.
    let fetched = await getProducts({
      country,
      limit: FETCH_LIMIT,
      complete: true,
      collection: params.collection,
      color: params.color,
      sortBy: params.sortBy,
      strictCollection: menuCollection ? true : undefined
    });

    // Menu "Area Rugs" handles: use the real Shopify collection when it exists.
    // Only when the collection does not exist do we fall back to keyword matching
    // over real products (never mock data, never invented tags).
    if (menuCollection && fetched.length === 0) {
      const realCollection = await getCollectionByHandle(menuCollection, { country });
      if (!realCollection) {
        const allProducts = await getProducts({ country, limit: FETCH_LIMIT, complete: true, color: params.color, sortBy: params.sortBy });
        fetched = allProducts.filter((product) => productMatchesFilter(product, 'collection', menuCollection));
      }
    }

    products = applyShopFilters(fetched, filters);
  }

  // Reveal PAGE_SIZE products at a time; ?show=N keeps the count in the URL.
  const requested = Number.parseInt(params.show ?? '', 10);
  const visibleCount = Number.isFinite(requested) && requested >= PAGE_SIZE ? Math.min(requested, products.length) : PAGE_SIZE;
  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = products.length > visibleProducts.length;
  const loadMoreQuery = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key !== 'show' && typeof value === 'string' && value) loadMoreQuery.set(key, value);
  }
  loadMoreQuery.set('show', String(visibleProducts.length + PAGE_SIZE));

  const colorFilter = parseColorFilter(params.color);
  const activeLabels = (['style', 'room', 'construction', 'material', 'collection'] as const).flatMap((key) => {
    const value = filters[key];
    return value ? [describeFilter(key, value).label] : [];
  });
  const emptyHeading =
    activeLabels.length === 1 ? `No rugs match ${activeLabels[0]} yet` : 'No rugs match these filters yet';

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      <main className="flex-1 py-12">
        <div className="editorial-container">
          
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h1 className="display-lg text-3xl sm:text-4xl md:text-5xl text-[var(--sukla-charcoal)]">
              All Handcrafted Rugs
            </h1>
          </div>

          {/* Two-column shell: left filter rail (desktop) + right content column */}
          <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10 lg:items-start my-8">

            {/* Column 1 — Interactive URL-Persisted Filter Rail (mobile button + modal live here too) */}
            <Suspense fallback={<div className="hidden lg:block h-96 bg-[var(--sukla-sand)] animate-pulse" />}>
              <FilterBar totalCount={products.length} />
            </Suspense>

            {/* Column 2 — Sort row, active chips, then grid or empty state */}
            <div className="min-w-0">
              <SortControl totalCount={products.length} />

              <ActiveFilterChips filters={filters} color={colorFilter} searchParams={params} />

              {/* Admin-facing banner for a mapped collection that is missing in
                  Shopify — a configuration error, not a normal "no matches"
                  empty state. Development only: it must not be reachable by
                  production visitors through any URL parameter. */}
              {configurationError && process.env.NODE_ENV === 'development' && (
                <div className="mb-6 border border-[var(--sukla-terracotta-text)] bg-[var(--sukla-cream)] px-4 py-3 font-sans text-sm text-[var(--sukla-charcoal)]">
                  <strong>Configuration error:</strong> the mapped Shopify collection was not found. Check{' '}
                  <code>
                    {source && source.kind === 'style' ? 'STYLE_COLLECTION_MAP' : 'CONSTRUCTION_COLLECTION_MAP'}
                  </code>{' '}
                  in <code>src/lib/collection-routing.ts</code>.
                </div>
              )}

              {/* Product Grid or Empty State */}
              {products.length === 0 && activeLabels.length > 0 ? (
                <div className="py-24 text-center space-y-4 border border-[var(--sukla-muted-border)] bg-[var(--sukla-cream)]">
                  <KnotGlyph size="md" className="text-[var(--sukla-taupe-text)]" />
                  <h2 className="heading text-xl text-[var(--sukla-charcoal)]">{emptyHeading}</h2>
                  <p className="font-sans text-sm text-[var(--sukla-charcoal)]/70 max-w-md mx-auto leading-relaxed">
                    We only list rugs that exist in our catalogue. As new pieces are added, they will appear here.
                  </p>
                  <Link
                    href={SHOP_ROOT_HREF}
                    className="inline-block bg-[var(--sukla-charcoal)] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                  >
                    View All Rugs
                  </Link>
                </div>
              ) : products.length === 0 ? (
                <div className="py-24 text-center space-y-4 border border-[var(--sukla-muted-border)] bg-[var(--sukla-cream)]">
                  <KnotGlyph size="md" className="text-[var(--sukla-taupe-text)]" />
                  <h2 className="heading text-xl text-[var(--sukla-charcoal)]">
                    No Rugs Match Your Filter Criteria
                  </h2>
                  <p className="font-sans text-sm text-[var(--sukla-charcoal)]/70 max-w-md mx-auto leading-relaxed">
                    Try selecting a broader material or color family, or clear your active filters.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-4">
                  {visibleProducts.map((product, idx) => (
                    <ProductCard key={product.id} product={product} priority={idx < 4} />
                  ))}

                  {/* Sits in the grid cell right after the last product. */}
                  {hasMore && (
                    <Link
                      href={`/shop?${loadMoreQuery.toString()}`}
                      scroll={false}
                      className="group flex min-h-48 flex-col items-center justify-center gap-3 self-stretch border border-[var(--sukla-charcoal)] px-6 text-center font-sans text-xs uppercase tracking-[0.18em] text-[var(--sukla-charcoal)] transition-colors duration-300 hover:bg-[var(--sukla-charcoal)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sukla-charcoal)]"
                    >
                      <span className="text-sm">Load more</span>
                      <span className="normal-case tracking-normal opacity-70">
                        Showing <span className="nums">{visibleProducts.length}</span> of <span className="nums">{products.length}</span>
                      </span>
                    </Link>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
