'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search as SearchIcon, X } from 'lucide-react';
import { shopifyCdnLoader } from '@/lib/shopify-image-loader';
import { getDisplayTitle } from '@/lib/product-display';
import { whatsappUrl } from '@/lib/contact';
import { SHOP_MENU, SHOP_COLLECTION_LINKS } from '@/lib/shop-menu';
import { addRecentSearchTerm, readRecentSearches } from '@/lib/recent-searches';
import type { SearchSuggestionProduct, StorefrontSearchResults } from '@/lib/search-suggestions';
import { trackEvent } from '@/lib/analytics';
import { fbqEvent } from '@/lib/meta-pixel';
import { useCurrency } from '@/components/providers/CurrencyProvider';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchStatus = 'idle' | 'loading' | 'error' | 'done';

/** One navigable suggestion row (product, collection or article). */
interface Suggestion {
  kind: 'product' | 'collection' | 'article';
  href: string;
  title: string;
  product?: SearchSuggestionProduct;
}

/**
 * Popular search terms shown before the shopper types. Derived ONLY from the
 * real Shop menu labels and collection links (repository navigation data);
 * never from invented catalog or query data.
 */
const POPULAR_SEARCHES: readonly string[] = (() => {
  const seen = new Set<string>();
  const terms: string[] = [];
  const push = (label: string) => {
    const trimmed = label.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) return;
    seen.add(key);
    terms.push(trimmed);
  };

  // Up to two labels per menu column, in the order a shopper is most likely
  // to search: material, construction, style, room.
  for (const columnId of ['material', 'construction', 'style', 'room']) {
    const column = SHOP_MENU.find((entry) => entry.id === columnId);
    column?.items
      .filter((entry) => entry.param)
      .slice(0, 2)
      .forEach((entry) => push(entry.label));
  }
  for (const link of SHOP_COLLECTION_LINKS) push(link.label);

  return terms.slice(0, 8);
})();

/** Focusable elements inside the panel, for the Tab focus trap. */
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { format } = useCurrency();
  const listId = useId();

  // Read once per open (this component mounts only while open, client side).
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readRecentSearches());
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [results, setResults] = useState<StorefrontSearchResults | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const trimmedQuery = query.trim();
  const suggestions: Suggestion[] = results
    ? [
        ...results.products.map<Suggestion>((product) => ({
          kind: 'product',
          href: `/products/${product.handle}`,
          title: product.title,
          product
        })),
        ...results.collections.map<Suggestion>((collection) => ({
          kind: 'collection',
          href: `/collections/${collection.handle}`,
          title: collection.title
        })),
        ...results.articles.map<Suggestion>((article) => ({
          kind: 'article',
          href: `/journal/${article.handle}`,
          title: article.title
        }))
      ]
    : [];
  const resultCount = suggestions.length;

  // Open bookkeeping: report the open, focus the input and remember which
  // element opened the modal so focus can return there on close.
  useEffect(() => {
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    trackEvent('search_open');
    inputRef.current?.focus();
    return () => {
      restoreFocusRef.current?.focus();
    };
  }, []);

  // Escape closes (the Header's search button is refocused on unmount above).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced live suggestions from the /api/search route (real Shopify data).
  useEffect(() => {
    const term = query.trim();
    if (!term) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!response.ok) throw new Error('search failed');

        const data = (await response.json()) as StorefrontSearchResults;
        setResults(data);
        setStatus('done');
        setRecentSearches(addRecentSearchTerm(term));
        trackEvent('search', { query: term, resultCount: data.products.length + data.collections.length + data.articles.length });
        fbqEvent('track', 'Search', { search_string: term });
      } catch {
        if (controller.signal.aborted) return;
        setStatus('error');
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, retryToken]);

  const commitTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches(addRecentSearchTerm(clean));
  };

  const goToSuggestion = (suggestion: Suggestion, term: string) => {
    commitTerm(term);
    trackEvent('search_result_click', {
      handle: suggestion.href,
      title: suggestion.title,
      type: suggestion.kind,
      productId: suggestion.product?.id
    });
    onClose();
    router.push(suggestion.href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const index = activeIndex ?? 0;
      const target = suggestions[index];
      if (target) {
        goToSuggestion(target, trimmedQuery);
      } else {
        // Nothing to navigate to: keep the explicit empty state, but still
        // remember the term so it appears under Recent searches.
        commitTerm(trimmedQuery);
      }
      return;
    }

    if (resultCount === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) => (current === null ? 0 : (current + 1) % resultCount));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => current === null ? resultCount - 1 : (current - 1 + resultCount) % resultCount);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(resultCount - 1);
    }
  };

  // Tab cycles inside the dialog while it is open.
  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;

    const focusable = panelRef.current
      ? Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (element) => element.offsetParent !== null
        )
      : [];
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !panelRef.current?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const setTerm = (term: string) => {
    setQuery(term);
    setActiveIndex(null);
    if (term.trim()) setStatus('loading');
  };

  const optionId = (index: number) => `${listId}-option-${index}`;

  const renderProductRow = (suggestion: Suggestion, index: number) => {
    const product = suggestion.product as SearchSuggestionProduct;
    const { display } = getDisplayTitle(product.title);
    const isSelected = activeIndex === index;
    return (
      <li key={product.id} role="presentation">
        <Link
          href={suggestion.href}
          role="option"
          id={optionId(index)}
          aria-selected={isSelected}
          onClick={() => goToSuggestion(suggestion, trimmedQuery)}
          className={`flex items-center gap-4 p-3 bg-white border border-[var(--sukla-muted-border)] hover:border-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] transition-colors group ${
            isSelected ? 'border-[var(--sukla-charcoal)]' : ''
          }`}
        >
          <span className="relative block w-14 h-16 shrink-0 overflow-hidden bg-[var(--sukla-sand)]">
            {product.image && (
              <Image
                src={product.image.url}
                alt={product.image.altText || product.title}
                fill
                loader={shopifyCdnLoader}
                sizes="64px"
                className="object-cover"
              />
            )}
          </span>
          <span className="flex-1 min-w-0 text-left">
            <span className="heading block text-sm text-[var(--sukla-charcoal)] truncate">{display}</span>
            <span className="block text-xs text-[var(--sukla-charcoal)]/80 mt-1 font-medium">
              From{' '}
              <span className="nums">{format(product.price.amount, product.price.currencyCode).text}</span>
            </span>
          </span>
          <ArrowRight className="w-4 h-4 text-[var(--sukla-taupe-text)] group-hover:translate-x-1 group-hover:text-[var(--sukla-charcoal)] motion-safe:transition-all shrink-0 mr-2" />
        </Link>
      </li>
    );
  };

  const renderSecondaryRow = (suggestion: Suggestion, index: number) => {
    const isSelected = activeIndex === index;
    return (
      <li key={suggestion.href} role="presentation">
        <Link
          href={suggestion.href}
          role="option"
          id={optionId(index)}
          aria-selected={isSelected}
          onClick={() => goToSuggestion(suggestion, trimmedQuery)}
          className={`flex items-center justify-between gap-3 px-4 py-2.5 text-left text-xs font-sans transition-colors hover:bg-[var(--sukla-sand)] hover:text-[var(--sukla-terracotta)] ${
            isSelected ? 'bg-white font-semibold text-[var(--sukla-charcoal)]' : 'text-[var(--sukla-charcoal)]'
          }`}
        >
          <span className="truncate">{suggestion.title}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--sukla-taupe-text)] shrink-0" />
        </Link>
      </li>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Search" id="site-search-modal">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />

      <div className="relative min-h-screen flex items-start justify-center pt-16 md:pt-24 px-4 pb-12">
        <div
          ref={panelRef}
          onKeyDown={handlePanelKeyDown}
          className="relative w-full max-w-3xl bg-white border border-[var(--sukla-muted-border)] shadow-2xl p-6 md:p-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--sukla-muted-border)]">
            <h2 className="heading text-lg text-[var(--sukla-charcoal)]">Search</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search input */}
          <div className="relative my-5">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--sukla-taupe-text)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setTerm(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search by collection, technique, material, or colour..."
              autoComplete="off"
              spellCheck={false}
              role="combobox"
              aria-expanded={trimmedQuery.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeIndex !== null ? optionId(activeIndex) : undefined}
              aria-label="Search rugs"
              className="w-full bg-white border border-[var(--sukla-muted-border)] pl-11 pr-4 py-3.5 text-sm font-sans text-[var(--sukla-charcoal)] placeholder:text-[var(--sukla-taupe-text)] focus:outline-none focus:border-[var(--sukla-charcoal)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-widest font-sans text-[var(--sukla-taupe-text)] hover:text-[var(--sukla-charcoal)]"
              >
                Clear
              </button>
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {trimmedQuery && status === 'done' ? `${resultCount} ${resultCount === 1 ? 'result' : 'results'}` : ''}
          </p>

          {/* Zero-query state: recent searches, popular searches and quick links. */}
          {!trimmedQuery && (
            <div className="space-y-5">
              {recentSearches.length > 0 && (
                <div>
                  <span className="eyebrow block text-[10px] uppercase tracking-widest text-[var(--sukla-taupe-text)] font-sans mb-3">
                    Recent searches
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setTerm(term)}
                        className="px-3.5 py-1.5 bg-white border border-[var(--sukla-muted-border)] text-xs font-sans text-[var(--sukla-charcoal)] hover:border-[var(--sukla-charcoal)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="eyebrow block text-[10px] uppercase tracking-widest text-[var(--sukla-taupe-text)] font-sans mb-3">
                  Popular searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setTerm(term)}
                      className="px-3.5 py-1.5 bg-white border border-[var(--sukla-muted-border)] text-xs font-sans text-[var(--sukla-charcoal)] hover:border-[var(--sukla-charcoal)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--sukla-muted-border)]/60 flex flex-wrap gap-x-6 gap-y-2">
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="text-[11px] font-sans uppercase tracking-[0.18em] font-semibold text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] hover-underline-animation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                >
                  View all rugs
                </Link>
                <Link
                  href="/#find-your-rug-heading"
                  onClick={onClose}
                  className="text-[11px] font-sans uppercase tracking-[0.18em] font-semibold text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] hover-underline-animation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                >
                  Find your rug
                </Link>
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-sans uppercase tracking-[0.18em] font-semibold text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] hover-underline-animation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
                >
                  WhatsApp us
                </a>
              </div>
            </div>
          )}

          {/* Loading skeleton rows. */}
          {trimmedQuery && status === 'loading' && (
            <ul className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((row) => (
                <li key={row} className="flex items-center gap-4 p-3 bg-white border border-[var(--sukla-muted-border)]">
                  <span className="w-14 h-16 shrink-0 bg-[var(--sukla-sand)] animate-pulse" />
                  <span className="flex-1 space-y-2">
                    <span className="block h-3 w-2/3 bg-[var(--sukla-sand)] animate-pulse" />
                    <span className="block h-3 w-1/4 bg-[var(--sukla-sand)] animate-pulse" />
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Explicit error state with recovery. */}
          {trimmedQuery && status === 'error' && (
            <div className="text-center py-10 space-y-3">
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]">We couldn&rsquo;t load search results.</p>
              <button
                type="button"
                onClick={() => {
                  setStatus('loading');
                  setRetryToken((token) => token + 1);
                }}
                className="px-4 py-2 text-xs font-sans uppercase tracking-[0.18em] font-semibold border border-[var(--sukla-charcoal)] text-[var(--sukla-charcoal)] hover:bg-[var(--sukla-charcoal)] hover:text-[var(--sukla-ivory)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
              >
                Try again
              </button>
            </div>
          )}

          {/* Explicit empty state. */}
          {trimmedQuery && status === 'done' && resultCount === 0 && (
            <div className="text-center py-10 space-y-3">
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]">
                No rugs match &ldquo;{trimmedQuery}&rdquo;
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="inline-block text-[11px] font-sans uppercase tracking-[0.18em] font-semibold text-[var(--sukla-terracotta)] hover-underline-animation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
              >
                View All Rugs
              </Link>
            </div>
          )}

          {/* Results: products, then collections and journal articles. */}
          {trimmedQuery && status === 'done' && resultCount > 0 && results && (
            <div className="max-h-[60vh] overflow-y-auto pr-1">
              <ul id={listId} role="listbox" aria-label="Search suggestions" className="space-y-3">
                {results.products.map((product, index) =>
                  renderProductRow(
                    { kind: 'product', href: `/products/${product.handle}`, title: product.title, product },
                    index
                  )
                )}
              </ul>

              {results.collections.length > 0 && (
                <div className="mt-5">
                  <span className="eyebrow block text-[10px] uppercase tracking-widest text-[var(--sukla-taupe-text)] font-sans mb-2">
                    Collections
                  </span>
                  <ul className="border-t border-[var(--sukla-muted-border)]">
                    {results.collections.map((collection, offset) =>
                      renderSecondaryRow(
                        { kind: 'collection', href: `/collections/${collection.handle}`, title: collection.title },
                        results.products.length + offset
                      )
                    )}
                  </ul>
                </div>
              )}

              {results.articles.length > 0 && (
                <div className="mt-5">
                  <span className="eyebrow block text-[10px] uppercase tracking-widest text-[var(--sukla-taupe-text)] font-sans mb-2">
                    Journal
                  </span>
                  <ul className="border-t border-[var(--sukla-muted-border)]">
                    {results.articles.map((article, offset) =>
                      renderSecondaryRow(
                        { kind: 'article', href: `/journal/${article.handle}`, title: article.title },
                        results.products.length + results.collections.length + offset
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
