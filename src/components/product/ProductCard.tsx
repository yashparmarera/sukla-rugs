'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { shopifyCdnLoader } from '@/lib/shopify-image-loader';
import { Heart } from 'lucide-react';
import { Product } from '@/types';
import { trackEvent } from '@/lib/analytics';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { getDisplayTitle } from '@/lib/product-display';



interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, priority = false }) => {
  const { isSaved, toggle } = useWishlist();
  const isWishlisted = isSaved(product.id);
  const secondaryImage = product.images[1] || product.featuredImage;

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const result = toggle(product.id);
    if (result !== 'full') {
      trackEvent('wishlist', { productId: product.id, productTitle: product.title, action: result === 'added' ? 'add' : 'remove' });
    }
  };

  const { format } = useCurrency();
  // Pick a variant price deterministically using the product ID as a seed so
  // the same product always shows the same price (no hydration mismatch, no
  // flicker on re-render). Falls back to minVariantPrice if no variants exist.
  const { minVariantPrice } = product.priceRange;
  const displayPrice = (() => {
    const v = product.variants;
    if (!v || v.length === 0) return minVariantPrice;
    // Simple djb2-style hash on the product id string → stable index
    let hash = 5381;
    for (let i = 0; i < product.id.length; i++) {
      hash = (hash * 33) ^ product.id.charCodeAt(i);
    }
    const idx = Math.abs(hash) % v.length;
    return v[idx].price;
  })();
  const formattedPrice = format(displayPrice.amount, displayPrice.currencyCode).text;
  const { display: displayTitle } = getDisplayTitle(product.title);
  // Only real data: construction and material when set, otherwise the product type.
  const attributeLine =
    [product.metafields.construction || product.metafields.technique, product.metafields.material]
      .filter(Boolean)
      .join(' • ') ||
    product.productType ||
    '';

  return (
    <div className="group relative flex flex-col md:bg-white transition-all duration-300">
      {/* Image Container with Hover Swap */}
      <div className="relative">
      <Link
        href={`/products/${product.handle}`}
        className="relative block aspect-[3/4] md:aspect-square w-full overflow-hidden bg-[var(--sukla-sand)] md:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--sukla-charcoal)]"
      >

        {/* Primary Image — matted frame: whole rug shown on an ivory tile,
            never cropped, so mixed-aspect photography reads as a uniform catalog. */}
        <Image
          src={product.featuredImage.url}
          alt={product.featuredImage.altText || product.title}
          fill
          loader={shopifyCdnLoader}
          priority={priority}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="object-cover md:object-contain p-0 md:p-2 group-hover:opacity-0 transition-opacity duration-700 ease-in-out"
        />

        {/* Secondary Image (Hover) */}
        <Image
          src={secondaryImage.url}
          alt={secondaryImage.altText || `${product.title} secondary view`}
          fill
          loader={shopifyCdnLoader}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="object-cover md:object-contain p-0 md:p-2 opacity-0 max-md:hidden group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-in-out"
        />

      </Link>

      {/* Mobile wishlist: round white button over the image; 44px touch area, 32px visual circle. */}
      <button
        type="button"
        onClick={toggleWishlist}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={isWishlisted}
        className="md:hidden absolute top-0 right-0 z-10 w-11 h-11 flex items-center justify-center group/heart focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--sukla-charcoal)]"
      >
        <span className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-[var(--sukla-charcoal)]">
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[var(--sukla-terracotta)] text-[var(--sukla-terracotta)]' : ''}`} />
        </span>
      </button>
      </div>

      {/* Content Metadata */}
      <div className="min-w-0 p-0 pt-2.5 text-left md:pt-0 md:p-4 flex-1 flex flex-col justify-between gap-1 md:gap-2 md:bg-white">
        <div>
          {attributeLine && (
            <span className="hidden md:block text-[10px] uppercase tracking-[0.2em] text-[var(--sukla-taupe-text)] font-sans">
              {attributeLine}
            </span>
          )}
          <Link
            href={`/products/${product.handle}`}
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)]"
          >
            <h3
              className="heading text-xs sm:text-sm md:text-base break-words text-[var(--sukla-charcoal)] group-hover:text-[var(--sukla-terracotta)] transition-colors mt-0 md:mt-1 line-clamp-2"
              title={product.title}
            >
              {displayTitle}
            </h3>
          </Link>
          {product.subtitle && (
            <p className="hidden md:block text-xs font-sans text-[var(--sukla-charcoal)]/65 line-clamp-1 mt-0.5">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="pt-0 md:pt-2.5 md:border-t md:border-[var(--sukla-muted-border)]/60 flex items-center justify-start md:justify-between gap-2">
          <span className="nums text-sm font-medium text-[var(--sukla-charcoal)]">
            {formattedPrice}
          </span>
          <div className="flex items-center gap-1">
            {/* Wishlist: compact icon button; negative margins keep a ~44px touch target without adding row height. */}
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={isWishlisted}
              className="hidden md:block -my-3 -mr-1 p-3.5 rounded-full text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--sukla-charcoal)]"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[var(--sukla-terracotta)] text-[var(--sukla-terracotta)]' : ''}`} />
            </button>
            <Link
              href={`/products/${product.handle}`}
              className="hidden md:inline text-[10px] font-sans uppercase tracking-[0.18em] text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] hover-underline-animation font-semibold whitespace-nowrap"
            >
              Explore Rug
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
