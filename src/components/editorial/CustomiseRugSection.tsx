import React from 'react';
import Image from 'next/image';
import { HomeCustomSizeCalculator } from '@/components/product/CustomSizeCalculator';
import { whatsappUrl } from '@/lib/contact';

/**
 * Home page "Customise your rug" section. Server component: static copy around
 * the interactive calculator, which uses the same pricing table as the product page.
 */
export const CustomiseRugSection: React.FC = () => {
  return (
    <section
      aria-labelledby="customise-rug-heading"
      className="py-5 md:py-12 bg-white border-t border-[var(--sukla-muted-border)]"
    >
      <div className="editorial-container grid grid-cols-1 md:grid-cols-2 items-start gap-4 md:gap-6 lg:gap-8">
        {/* Desktop: the image cell is sticky below the header (items-start keeps it from stretching to
            the row height), so it stays pinned while the content and an open calculator scroll.
            The source image is a 3:4 collage with a thin white border baked in; the scale plus
            overflow-hidden crops that border so the image meets its box edge to edge. */}
        {/* Phone-only reorder (owner request): below md the text + calculator
            column is rendered first and the image follows beneath it. Desktop
            order is restored with the explicit md:order values, so the sticky
            image cell keeps its left column. */}
        <div className="order-2 md:order-1 md:sticky md:top-24">
          <div className="relative w-full aspect-video md:aspect-auto md:h-[calc(100vh-8rem)] md:min-h-[28rem] md:max-h-[680px] overflow-hidden bg-[var(--sukla-sand)]">
            <Image
              src="/images/home-custom.jpg"
              alt="Artisans hand-knotting, tufting and weaving a rug, with trays of coloured wool yarn samples"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              loading="lazy"
              className="object-cover object-center scale-[1.05]"
            />
          </div>
        </div>

        <div className="min-w-0 order-1 md:order-2">
          <div className="mb-3 md:mb-5 text-center md:text-left">
            <span className="block text-xs uppercase tracking-[0.25em] text-[var(--sukla-terracotta-text)] font-sans mb-1">
              Made to your measure
            </span>
            <h2
              id="customise-rug-heading"
              className="display-lg text-2xl md:text-3xl lg:text-4xl text-[var(--sukla-charcoal)]"
            >
              Customise your rug
            </h2>
          </div>

          <HomeCustomSizeCalculator />

          <p className="mt-3 font-sans text-base text-[var(--sukla-charcoal)]/75 leading-relaxed text-center md:text-left">
            Need a size that is not on the product page? Choose a construction, enter the width and length you need,
            and get an instant estimated price for a custom-size rug.
          </p>

          <p className="mt-3 font-sans text-sm text-[var(--sukla-charcoal)]/70 text-center md:text-left">
            Prefer to talk it through?{' '}
            <a
              href={whatsappUrl("Hi Sukla Rugs, I'd like a custom-size rug.")}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] hover-underline-animation font-semibold uppercase tracking-[0.18em] text-[10px] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sukla-charcoal)]"
            >
              Message our team on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
