interface DatedPrompt {
  data: {
    dateAdded?: string;
    lastUpdated?: string;
  };
}

interface ListingArticleInput {
  siteUrl: string;
  url: string;
  headline: string;
  description: string;
  datePublished?: string;
  lastReviewed?: string;
  prompts: DatedPrompt[];
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;

function toIsoDay(value: unknown): string | undefined {
  return typeof value === 'string' && ISO_DAY.test(value) ? value.slice(0, 10) : undefined;
}

/**
 * Dates and Article JSON-LD for a curated listing page (best-of roundups,
 * tool x category pages).
 *
 * datePublished is the day the page first shipped. dateModified is the latest
 * day the page's content actually changed: an editorial review, or a prompt
 * in the list being added or revised. It never reaches past today, so a
 * mistyped future date in content cannot leak into the markup.
 */
export function buildListingArticle({
  siteUrl,
  url,
  headline,
  description,
  datePublished,
  lastReviewed,
  prompts,
}: ListingArticleInput) {
  const today = new Date().toISOString().slice(0, 10);
  const published = toIsoDay(datePublished);

  const candidates = [
    published,
    toIsoDay(lastReviewed),
    ...prompts.flatMap((p) => [toIsoDay(p.data.dateAdded), toIsoDay(p.data.lastUpdated)]),
  ].filter((day): day is string => Boolean(day) && day! <= today);

  const modified = candidates.length ? candidates.sort().at(-1) : published;

  if (!published) {
    return { publishedTime: undefined, modifiedTime: modified, articleJsonLd: undefined };
  }

  const organization = { '@id': `${siteUrl}/#organization` };

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline,
    description,
    url,
    datePublished: published,
    dateModified: modified || published,
    author: organization,
    publisher: organization,
    image: `${siteUrl}/og-default.png`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
  };

  return { publishedTime: published, modifiedTime: modified || published, articleJsonLd };
}
