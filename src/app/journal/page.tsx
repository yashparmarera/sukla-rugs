import React from 'react';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { JournalCard } from '@/components/journal/JournalCard';
import { getSortedArticles } from '@/lib/journal';

export const metadata = {
  title: 'The Journal | Craft, Materiality & Interiors | SUKLA RUGS',
  description: 'Editorial perspectives on Indian rug weaving heritage, material science, and interior architecture.'
};

export default function JournalPage() {
  const [lead, ...rest] = getSortedArticles();
  const gridCols = rest.length <= 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';

  return (
    <div className="flex flex-col min-h-screen bg-[var(--sukla-ivory)]">
      <Header />

      <main className="flex-1">
        <div className="editorial-container">
          <header className="grid items-end gap-6 border-b border-[var(--sukla-muted-border)] py-14 text-center md:py-20 lg:grid-cols-12 lg:gap-12 lg:text-left">
            <div className="space-y-5 lg:col-span-7">
              <KnotGlyph size="md" className="mx-auto text-[var(--sukla-terracotta)] lg:mx-0" />
              <span className="eyebrow block text-xs text-[var(--sukla-taupe-text)]">Editorial Publications</span>
              <h1 className="display-xl text-5xl text-[var(--sukla-charcoal)] sm:text-6xl lg:text-7xl">The Sukla Journal</h1>
            </div>
            <p className="mx-auto max-w-md font-sans text-base leading-relaxed text-[var(--sukla-charcoal)]/75 md:text-lg lg:col-span-4 lg:col-start-9 lg:mx-0">
              In-depth essays on Bhadohi craft heritage, material analysis, and luxury interior curation.
            </p>
          </header>

          {lead && (
            <section className="py-12 md:py-16" aria-label="Latest story">
              <JournalCard article={lead} variant="lead" priority sizes="(min-width:1024px) 58vw, 100vw" />
            </section>
          )}

          {rest.length > 0 && (
            <section className="border-t border-[var(--sukla-muted-border)] pb-20 pt-10 md:pb-28" aria-labelledby="more-stories">
              <h2 id="more-stories" className="eyebrow mb-10 text-center text-xs text-[var(--sukla-taupe-text)] lg:text-left">
                More stories
              </h2>
              <div className={`grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-y-14 ${gridCols}`}>
                {rest.map((article, i) => (
                  <JournalCard
                    key={article.id}
                    article={article}
                    variant="grid"
                    index={i + 1}
                    sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
