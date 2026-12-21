'use client';

/**
 * MetaPixel — loads the Meta Pixel base code and fires PageView on every
 * route change. Mounted once in src/app/layout.tsx.
 *
 * The pixel script is only injected after the visitor grants marketing
 * consent in the cookie banner. The consent-changed event re-evaluates so
 * a shopper who accepts during their visit gets the pixel without a reload.
 *
 * The noscript <img> fallback is intentionally omitted: it fires PageView
 * unconditionally regardless of consent, which would violate GDPR.
 */

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { META_PIXEL_ID } from '@/lib/meta-pixel';
import { hasMarketingConsent } from '@/lib/consent';

type FbqFn = (...args: unknown[]) => void;

type WindowWithFbq = Window & {
  fbq?: FbqFn & {
    callMethod?: (...a: unknown[]) => void;
    push: FbqFn;
    loaded: boolean;
    version: string;
    queue: unknown[][];
  };
  _fbq?: unknown;
  _metaPixelLoaded?: boolean;
};

function injectPixelScript(): void {
  if (typeof window === 'undefined') return;
  const w = window as WindowWithFbq;
  if (w._metaPixelLoaded) return;

  // Meta Pixel base code — consent-gated; noscript fallback omitted (GDPR).
  if (!w.fbq) {
    const fbq: FbqFn & {
      callMethod?: (...a: unknown[]) => void;
      push: FbqFn;
      loaded: boolean;
      version: string;
      queue: unknown[][];
    } = Object.assign(
      function (...args: unknown[]) {
        if (fbq.callMethod) {
          fbq.callMethod(...args);
        } else {
          fbq.queue.push(args);
        }
      },
      {
        push: (...args: unknown[]) => fbq(...args),
        loaded: true,
        version: '2.0',
        queue: [] as unknown[][],
      }
    );
    w.fbq = fbq;
    w._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const firstScript = document.getElementsByTagName('script')[0];
    firstScript.parentNode!.insertBefore(script, firstScript);
  }

  w.fbq!('init', META_PIXEL_ID);
  w.fbq!('track', 'PageView');
  w._metaPixelLoaded = true;
}

function firePageView(): void {
  if (typeof window === 'undefined') return;
  const w = window as WindowWithFbq;
  if (w._metaPixelLoaded && typeof w.fbq === 'function') {
    w.fbq('track', 'PageView');
  }
}

export function MetaPixel(): null {
  const pathname = usePathname();

  // On mount: inject if consent already granted.
  useEffect(() => {
    if (hasMarketingConsent()) injectPixelScript();
  }, []);

  // On route change: fire PageView.
  useEffect(() => {
    if (hasMarketingConsent()) firePageView();
  }, [pathname]);

  // On consent change (visitor accepts during the session): inject.
  useEffect(() => {
    const handler = () => {
      if (hasMarketingConsent()) injectPixelScript();
    };
    window.addEventListener('sukla:consent-changed', handler);
    return () => window.removeEventListener('sukla:consent-changed', handler);
  }, []);

  return null;
}
