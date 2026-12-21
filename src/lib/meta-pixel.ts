/**
 * Meta Pixel (Facebook Pixel) helper — Next.js / Sukla Rugs.
 *
 * The pixel only fires after the visitor grants marketing/advertising consent
 * in the cookie banner (hasMarketingConsent()). This satisfies GDPR/ePrivacy
 * requirements and honours the existing consent system in src/lib/consent.ts.
 *
 * Usage:
 *   pageview()         — call on every route change (handled in MetaPixel.tsx)
 *   event('ViewContent', { content_name: 'Hand Knotted Rug' })
 *   event('AddToCart',   { currency: 'INR', value: 29000 })
 *   event('Purchase',    { currency: 'INR', value: 29000, order_id: '...' })
 *
 * Standard Meta event names:
 *   PageView | ViewContent | AddToCart | InitiateCheckout | Purchase | Search
 *   Lead | Contact | CustomizeProduct | FindLocation
 */

export const META_PIXEL_ID = '1110818495304866';

type WindowWithFbq = Window & {
  fbq?: (...args: unknown[]) => void;
  _fbq?: unknown;
};

/** Fire a standard or custom Meta Pixel event. No-ops when fbq is absent. */
export function fbqEvent(
  type: 'track' | 'trackCustom',
  eventName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  const w = window as WindowWithFbq;
  if (typeof w.fbq !== 'function') return;
  if (params) {
    w.fbq(type, eventName, params);
  } else {
    w.fbq(type, eventName);
  }
}

/** Convenience: PageView. Called automatically on route change. */
export function metaPageView(): void {
  fbqEvent('track', 'PageView');
}

/** Convenience: ViewContent — call on product page. */
export function metaViewContent(params: {
  content_name: string;
  content_ids?: string[];
  content_type?: string;
  currency?: string;
  value?: number;
}): void {
  fbqEvent('track', 'ViewContent', params);
}

/** Convenience: AddToCart — call when shopper adds an item. */
export function metaAddToCart(params: {
  content_name: string;
  content_ids?: string[];
  currency: string;
  value: number;
}): void {
  fbqEvent('track', 'AddToCart', params);
}

/** Convenience: InitiateCheckout — call when shopper starts checkout. */
export function metaInitiateCheckout(params?: {
  currency?: string;
  value?: number;
  num_items?: number;
}): void {
  fbqEvent('track', 'InitiateCheckout', params);
}

/** Convenience: Search — call on search query. */
export function metaSearch(searchString: string): void {
  fbqEvent('track', 'Search', { search_string: searchString });
}
