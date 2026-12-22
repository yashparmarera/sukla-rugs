'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProductCard } from './ProductCard';
import type { Product } from '@/types';

interface ProductCarouselProps {
  products: Product[];
  speed?: number;      // px/s, default 50
  resumeDelay?: number; // ms after touch before resuming, default 2000
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  products,
  speed = 50,
  resumeDelay = 2000,
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [ready, setReady] = useState(false);

  // Wait one frame after mount so layout is complete and scrollWidth is accurate
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = outerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Needs actual overflow to scroll
    if (el.scrollWidth <= el.clientWidth) return;

    let last = performance.now();

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;

      if (!pausedRef.current && el) {
        const half = el.scrollWidth / 2;
        el.scrollLeft += speed * delta;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [ready, speed]);

  const pause = () => {
    pausedRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const resume = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, resumeDelay);
  };

  const loopItems = [...products, ...products];

  return (
    <div
      ref={outerRef}
      className="overflow-x-scroll scrollbar-hide -mx-4 md:-mx-5"
      style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
      onPointerDown={pause}
      onPointerUp={resume}
    >
      <div className="flex gap-4 md:gap-5" style={{ width: 'max-content' }}>
        {loopItems.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="shrink-0 w-[72vw] sm:w-[55vw] md:w-[28vw] lg:w-[22vw] xl:w-[17vw]"
            aria-hidden={i >= products.length ? true : undefined}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
};
