import React from 'react';
import Link from 'next/link';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { LEGAL_EFFECTIVE_DATE, LEGAL_PAGES } from '@/lib/legal/shared';

interface LegalPageShellProps {
  kicker: string;
  title: string;
  showEffectiveDate: boolean;
  toc: { id: string; label: string }[];
  currentHref: string;
  children: React.ReactNode;
}

const NAV_LINK_CLASS =
  'hover:text-[var(--sukla-terracotta)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-terracotta)]';

/** Shared layout for the legal and policy pages: header, table of contents, readable article column, related policies. */
export const LegalPageShell: React.FC<LegalPageShellProps> = ({
  kicker,
  title,
  showEffectiveDate,
  toc,
  currentHref,
  children
}) => {
  const related = LEGAL_PAGES.filter((page) => page.href !== currentHref);

  return (
    <main className="flex-1 py-8 md:py-12 font-[family-name:var(--font-montserrat)]">
      <div className="editorial-container space-y-6 md:space-y-8">
        <header className="text-center space-y-2 max-w-3xl mx-auto">
          <KnotGlyph size="md" className="text-[var(--sukla-terracotta)]" />
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
            {kicker}
          </span>
          <h1 data-legal-text className="display-lg text-2xl sm:text-3xl md:text-4xl text-[var(--sukla-charcoal)] break-words">
            {title}
          </h1>
          {showEffectiveDate && (
            <p data-legal-text className="nums text-sm font-sans text-[var(--sukla-taupe-text)]">
              Effective Date: <time dateTime={LEGAL_EFFECTIVE_DATE.iso}>{LEGAL_EFFECTIVE_DATE.display}</time>
            </p>
          )}
        </header>

        <div className="grid gap-6 lg:grid-cols-[12rem_minmax(0,70ch)] lg:justify-center lg:gap-10">
          <nav
            aria-label="On this page"
            className="self-start bg-white border border-[var(--sukla-muted-border)] p-4 lg:bg-transparent lg:border-0 lg:p-0 lg:sticky lg:top-28"
          >
            <p className="eyebrow text-[11px] text-[var(--sukla-taupe-text)] mb-2">On this page</p>
            <ol className="space-y-1.5 text-sm font-sans text-[var(--sukla-charcoal)]/80">
              {toc.map((entry) => (
                <li key={entry.id}>
                  <a href={`#${entry.id}`} className={NAV_LINK_CLASS}>
                    {entry.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0 max-w-[70ch] font-sans text-[14px] md:text-[15px] leading-[1.65] text-[var(--sukla-charcoal)]/85 break-words">
            {children}

            <nav
              aria-label="Related policies"
              className="mt-8 pt-5 border-t border-[var(--sukla-muted-border)]"
            >
              <p className="eyebrow text-[11px] text-[var(--sukla-taupe-text)] mb-2">Related policies</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                {related.map((page) => (
                  <li key={page.href}>
                    <Link href={page.href} className={`text-[var(--sukla-charcoal)] underline underline-offset-4 ${NAV_LINK_CLASS}`}>
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </div>
      </div>
    </main>
  );
};
