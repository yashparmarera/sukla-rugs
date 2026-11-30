import React from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { MOCK_JOURNAL_ARTICLES } from '@/lib/shopify/mock-data';
import { JournalCard } from '@/components/journal/JournalCard';
import { PULL_QUOTES, formatJournalDate, getSortedArticles, parseArticleBody } from '@/lib/journal';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { ArrowLeft } from 'lucide-react';

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = MOCK_JOURNAL_ARTICLES.find((a) => a.slug === slug);

  if (!article) return { title: 'Article Not Found | SUKLA RUGS' };

  const description = article.metaDescription ?? article.excerpt;
  if (article.metaTitle) {
    const url = `https://www.suklarugs.com/journal/${article.slug}`;
    const image = `https://www.suklarugs.com${article.image.url}`;
    return {
      title: { absolute: article.metaTitle },
      description,
      alternates: { canonical: url },
      openGraph: {
        title: article.metaTitle,
        description,
        url,
        type: 'article',
        images: [{ url: image, width: article.image.width, height: article.image.height, alt: article.image.altText }]
      }
    };
  }

  return {
    title: `${article.title} | SUKLA RUGS Journal`,
    description
  };
}

export default async function JournalArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = MOCK_JOURNAL_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const blocks = parseArticleBody(article.content);
  const pullQuote = PULL_QUOTES[article.slug];
  const related = getSortedArticles().filter((a) => a.id !== article.id).slice(0, 2);
  const focusRing =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sukla-terracotta)]';
  const backLink = (
    <Link
      href="/journal"
      className={`hover-underline-animation inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] ${focusRing}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to the Journal
    </Link>
  );
  const firstParagraphIndex = blocks.findIndex((b) => b.type === 'p');

  return (
    <div className="flex flex-col min-h-screen bg-[var(--sukla-ivory)]">
      <Header />

      <main className="flex-1">
        <article className="pb-16 pt-8 md:pb-24 md:pt-12">
          <header className="editorial-container mx-auto max-w-3xl text-center">
            <div className="flex justify-center">{backLink}</div>
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--sukla-taupe-text)]">
              <span className="font-semibold text-[var(--sukla-terracotta-text)]">{article.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>{formatJournalDate(article.publishedAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>By {article.author}</span>
            </p>
            <h1 className="display-lg mt-6 break-words text-4xl leading-[1.05] text-[var(--sukla-charcoal)] text-balance md:text-6xl">
              {article.heading ?? article.title}
            </h1>
            <KnotGlyph size="md" className="mx-auto mt-8 text-[var(--sukla-terracotta)]" />
          </header>

          <figure className="editorial-container mt-10 md:mt-14">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-6xl overflow-hidden bg-[var(--sukla-sand)] md:aspect-[21/9]">
              <Image
                src={article.image.url}
                alt={article.image.altText || article.title}
                fill
                priority
                sizes="(min-width:1280px) 1152px, 100vw"
                unoptimized={article.unoptimizedImage}
                className="object-cover"
              />
            </div>
          </figure>

          <div className="editorial-container mt-12 md:mt-16">
            <div className="mx-auto max-w-[68ch] font-[family-name:var(--font-serif)] text-lg leading-[1.75] text-[var(--sukla-charcoal)] md:text-xl">
              {!article.metaTitle && <p className="mb-6">{article.excerpt}</p>}
              {blocks.map((block, i) => {
                if (block.type === 'h2') {
                  return (
                    <h2 key={i} className="heading mb-4 mt-14 text-2xl text-[var(--sukla-charcoal)] md:text-3xl">
                      {block.text}
                    </h2>
                  );
                }
                const isFirst = i === firstParagraphIndex;
                return (
                  <React.Fragment key={i}>
                    <p
                      className={`mt-6 first:mt-0 ${isFirst ? 'first-letter:float-left first-letter:pr-3 first-letter:text-6xl first-letter:leading-[0.9] first-letter:text-[var(--sukla-terracotta-text)]' : ''}`}
                    >
                      {block.text}
                    </p>
                    {pullQuote && pullQuote.afterBlock === i && (
                      <blockquote className="my-12 border-y border-[var(--sukla-muted-border)] py-10 text-center">
                        <p className="display-lg text-2xl text-[var(--sukla-charcoal)] text-balance md:text-3xl">
                          “{pullQuote.text}”
                        </p>
                      </blockquote>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="mx-auto mt-14 flex max-w-[68ch] justify-center border-t border-[var(--sukla-muted-border)] pt-6">
              {backLink}
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="border-t border-[var(--sukla-muted-border)] py-16 md:py-20" aria-labelledby="continue-reading">
            <div className="editorial-container">
              <h2 id="continue-reading" className="display-lg mb-10 text-center text-2xl text-[var(--sukla-charcoal)] md:text-3xl">
                Continue reading
              </h2>
              <div className="mx-auto grid max-w-4xl gap-x-8 gap-y-12 sm:grid-cols-2">
                {related.map((a) => (
                  <JournalCard key={a.id} article={a} variant="compact" sizes="(min-width:1024px) 448px, (min-width:640px) 50vw, 100vw" />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}