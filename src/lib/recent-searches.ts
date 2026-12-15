/**
 * Recent search terms (browser localStorage contract, wishlist pattern).
 *
 * Only the shopper's own search terms are stored, never product data, so the
 * modal always shows current Shopify results for a repeated term. Versioned
 * key so the shape can change later.
 */

/** localStorage key. Versioned so the shape can change later. */
export const RECENT_SEARCHES_STORAGE_KEY = 'sukla.recent-searches.v1';

/** Upper bound for stored terms. */
export const MAX_RECENT_SEARCHES = 5;

/** Terms longer than this are rejected (same cap the /api/search route applies). */
export const MAX_RECENT_SEARCH_TERM_LENGTH = 100;

/** True for terms worth storing: trimmed, non-empty, within the length cap. */
export function isValidRecentSearchTerm(term: string): boolean {
  const trimmed = term.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_RECENT_SEARCH_TERM_LENGTH;
}

/**
 * Returns valid, de-duplicated search terms (max MAX_RECENT_SEARCHES),
 * newest first. Anything unexpected yields an empty list.
 */
export function sanitizeRecentSearches(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const value of input) {
    if (typeof value !== 'string') continue;
    const trimmed = value.trim();
    if (!isValidRecentSearchTerm(trimmed)) continue;
    const key = keyFor(trimmed);
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push(trimmed);
    if (terms.length >= MAX_RECENT_SEARCHES) break;
  }
  return terms;
}

/** Parses the raw localStorage string. Any garbage yields an empty list. */
export function parseStoredRecentSearches(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return sanitizeRecentSearches(JSON.parse(raw));
  } catch {
    return [];
  }
}

/** De-duplication key: terms differing only in case or spacing are the same search. */
function keyFor(term: string): string {
  return term.trim().toLowerCase();
}

/**
 * Stores a term as the most recent search and returns the new list. Invalid
 * terms change nothing. Storage errors (quota, privacy mode) are ignored:
 * the in-memory list is still returned.
 */
export function addRecentSearchTerm(term: string): string[] {
  const trimmed = term.trim();
  if (!isValidRecentSearchTerm(trimmed)) return readRecentSearches();

  const next = [trimmed, ...readRecentSearches().filter((entry) => keyFor(entry) !== keyFor(trimmed))].slice(
    0,
    MAX_RECENT_SEARCHES
  );

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Best effort only: search still works without persistence.
    }
  }
  return next;
}

/** Current stored list, newest first. Safe outside the browser (returns []). */
export function readRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseStoredRecentSearches(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY));
  } catch {
    return [];
  }
}
