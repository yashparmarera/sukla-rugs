/**
 * Shared types for the header search suggestion contract between
 * `/api/search` (server) and `SearchModal` (client). Types only: this module
 * never imports the Shopify client, so a client component can depend on the
 * contract without pulling server code into its bundle.
 */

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
