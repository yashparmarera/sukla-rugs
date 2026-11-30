import { MOCK_JOURNAL_ARTICLES } from '@/lib/shopify/mock-data';

export type JournalArticleData = (typeof MOCK_JOURNAL_ARTICLES)[number];

/** "2026-11-27" -> "27 November 2026". UTC keeps server and client output identical. */
export function formatJournalDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(d);
}

/** Newest first. Array.prototype.sort is stable, so ties keep their array order. */
export function getSortedArticles(): JournalArticleData[] {
  return [...MOCK_JOURNAL_ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export interface ArticleBlock {
  type: 'h2' | 'p';
  text: string;
}

/** Blank-line separated blocks; a "## " prefix marks a subheading. */
export function parseArticleBody(content: string): ArticleBlock[] {
  return content.split(/\r?\n\r?\n/).map((block) =>
    block.startsWith('## ') ? { type: 'h2', text: block.slice(3) } : { type: 'p', text: block }
  );
}

/** Pull quotes must be verbatim sentences that already exist in the article body. */
export const PULL_QUOTES: Record<string, { afterBlock: number; text: string }> = {
  'hands-of-heritage-weavers-behind-sukla-rugs': {
    afterBlock: 1,
    text: 'Experience cannot be rushed, and you can feel those years of skill in every single rug they create.'
  }
};
