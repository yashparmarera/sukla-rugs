/**
 * Storefront API search used by the header search modal.
 *
 * One document serves both suggestion groups:
 *  - `search(query:)` returns Product and Article nodes (PAGE results are not
 *    requested: the Next.js app has no generic Shopify-pages route, so a page
 *    URL could only 404 or leak the Shopify domain).
 *  - `collections(query:)` matches collection titles for the "Collections"
 *    suggestion group.
 *
 * The query never goes through `getProducts`, whose fallback chain ends in
 * mock catalog data; callers of this document fail loudly instead.
 */
export const getSearchQuery = `
  query getSearch($query: String!, $first: Int = 12, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    search(query: $query, first: $first, types: [PRODUCT, ARTICLE]) {
      edges {
        node {
          __typename
          ... on Product {
            id
            handle
            title
            featuredImage {
              url
              altText
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
          ... on Article {
            id
            handle
            title
          }
        }
      }
    }
    collections(first: 6, query: $query) {
      edges {
        node {
          title
          handle
        }
      }
    }
  }
`;
