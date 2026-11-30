import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JournalCard } from '@/components/journal/JournalCard';
import { getSortedArticles } from '@/lib/journal';

export const JournalPreview: React.FC = () => {
  const articles = getSortedArticles().slice(0, 3);

  return (
    <section className="py-12 md:py-20 bg-[var(--sukla-ivory)]">
      <div className="editorial-container">
        <div className="mb-10 text-center md:mb-12">
          <span className="eyebrow mb-2 block text-xs text-[var(--sukla-terracotta-text)]">The Sukla Journal</span>
          <h2 className="display-lg text-2xl md:text-3xl lg:text-4xl text-[var(--sukla-charcoal)]">
            Stories on Craft & Materiality
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
          {articles.map((article, idx) => (
            <div key={article.id} className={idx === 2 ? 'hidden min-w-0 sm:block' : 'min-w-0'}>
              <JournalCard
                article={article}
                variant="compact"
                sizes="(min-width:640px) 33vw, 100vw"
              />
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link
            href="/journal"
            className="hover-underline-animation flex min-h-[44px] items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sukla-terracotta)]"
          >
            Read All Journal Articles <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
