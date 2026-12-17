'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProductCard } from './ProductCard';
import type { Product } from '@/types';

interface ProductCarouselProps {
  products: Product[];
  /** Pixels per second. Default 60. */
  speed?: number;
}

/**
 * Infinite auto-scrolling product carousel.
 * Duplicates the product list so it loops seamlessly.
 * Pauses on hover / focus. Respects prefers-reduced-motion (checked after mount only).
 */
export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  products,
  speed = 60,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const posRef = useRef(0);
  const pausedRef = useRef(false);
  // Start false on both server and client to avoid hydration mismatch.
  // Set to true after mount once we can safely read the DOM.
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setMounted(true);
  }, []);

  // Duplicate items so the list loops seamlessly
  const items = [...products, ...products];

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !mounted || reducedMotion) return;

    const halfWidth = track.scrollWidth / 2;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;

      if (!pausedRef.current) {
        posRef.current += speed * delta;
        if (posRef.current >= halfWidth) {
          posRef.current -= halfWidth;
        }
        track.style.transform = `translateX(-${posRef.current}px)`;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mounted, reducedMotion, speed]);

  const pause = () => { pausedRef.current = true; };
  const resume = () => { pausedRef.current = false; };

  // Before mount (SSR + hydration): render a plain flex row that matches
  // what the client will also render initially — no animation, no duplicates.
  // After mount we show the full looping track.
  if (!mounted) {
    return (
      <div className="overflow-hidden -mx-4 px-0 md:-mx-5">
        <div className="flex gap-4 md:gap-5" style={{ width: 'max-content' }}>
          {products.map((product) => (
            <div key={product.id} className="shrink-0 w-[72vw] sm:w-[44vw] md:w-[28vw] lg:w-[20vw] xl:w-[16vw]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Reduced-motion fallback: static grid
  if (reducedMotion) {
    return (
      <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden -mx-4 px-0 md:-mx-5"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
      aria-label="Auto-scrolling product carousel"
    >
      <div
        ref={trackRef}
        className="flex gap-4 md:gap-5 will-change-transform"
        style={{ width: 'max-content' }}
      >
        {items.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="shrink-0 w-[72vw] sm:w-[44vw] md:w-[28vw] lg:w-[20vw] xl:w-[16vw]"
            aria-hidden={i >= products.length}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
};
