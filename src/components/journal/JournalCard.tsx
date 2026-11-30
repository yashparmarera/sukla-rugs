import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatJournalDate, type JournalArticleData } from '@/lib/journal';

interface JournalCardProps {
  article: JournalArticleData;
  variant: 'lead' | 'grid' | 'compact';
  /** Zero-based position; shown as "02" etc. on the grid variant. */
  index?: number;
  priority?: boolean;
  sizes: string;
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sukla-terracotta)]';

export const JournalCard: React.FC<JournalCardProps> = ({ article, variant, index, priority, sizes }) => {
  const isLead = variant === 'lead';
  const aspect = isLead ? 'aspect-[3/2] lg:aspect-[16/9]' : 'aspect-[16/10]';

  const image = (
    <div className={`relative ${aspect} w-full overflow-hidden bg-[var(--sukla-sand)]`}>
      <Image
        src={article.image.url}
        alt={article.image.altText || article.title}
        fill
        priority={priority}
        sizes={sizes}
        unoptimized={article.unoptimizedImage}
        className="object-cover motion-safe:transition-transform motion-safe:duration-[1200ms] motion-safe:ease-out motion-safe:group-hover:scale-[1.03]"
      />
    </div>
  );

  const meta = (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--sukla-taupe-text)]">
      <span className="font-semibold text-[var(--sukla-terracotta-text)]">{article.category}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={article.publishedAt}>{formatJournalDate(article.publishedAt)}</time>
      {variant !== 'compact' && (
        <>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
        </>
      )}
    </p>
  );

  const cta = (
    <span className="hover-underline-animation inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[var(--sukla-charcoal)]">
      Read the story <ArrowRight className="h-3.5 w-3.5 text-[var(--sukla-terracotta)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
    </span>
  );

  if (isLead) {
    return (
      <Link href={`/journal/${article.slug}`} className={`group grid min-w-0 items-center gap-8 lg:grid-cols-12 lg:gap-14 ${focusRing}`}>
        <div className="lg:col-span-7">{image}</div>
        <div className="min-w-0 space-y-5 text-center lg:col-span-5 lg:text-left">
          {meta}
          <h2 className="display-lg break-words text-3xl text-[var(--sukla-charcoal)] text-balance sm:text-4xl xl:text-5xl">
            {article.title}
          </h2>
          <p className="font-sans text-base leading-relaxed text-[var(--sukla-charcoal)]/75">{article.excerpt}</p>
          {cta}
        </div>
      </Link>
    );
  }

  const compact = variant === 'compact';
  return (
    <Link href={`/journal/${article.slug}`} className={`group flex min-w-0 flex-col ${focusRing}`}>
      {image}
      <div className="mt-5 min-w-0 space-y-3 border-t border-[var(--sukla-muted-border)] pt-4">
        {!compact && typeof index === 'number' && (
          <span className="nums block text-xs tracking-[0.2em] text-[var(--sukla-taupe-text)]">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        {meta}
        <h3 className={`heading break-words text-[var(--sukla-charcoal)] ${compact ? 'text-lg' : 'text-xl md:text-2xl'}`}>
          {article.title}
        </h3>
        <p className={`font-sans text-sm leading-relaxed text-[var(--sukla-charcoal)]/75 ${compact ? 'max-md:hidden line-clamp-2' : 'line-clamp-3'}`}>
          {article.excerpt}
        </p>
        {!compact && cta}
      </div>
    </Link>
  );
};
