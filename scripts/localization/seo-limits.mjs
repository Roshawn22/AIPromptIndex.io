// Shared by BaseLayout, translation tooling and the SEO guards. Reserve room for
// the brand in the source title so a long title cannot silently lose its suffix.
export const SEO_TITLE_MAX = 60;
export const SEO_TITLE_SUFFIX = ' | AIPromptIndex';
export const SEO_DESCRIPTION_MAX = 155;

// Room left for the page title once the suffix is appended.
export const SEO_TITLE_BUDGET = SEO_TITLE_MAX - SEO_TITLE_SUFFIX.length;

export function renderedSeoTitle(title) {
  return /AI Prompt Index|AIPromptIndex/.test(title) ? title : `${title}${SEO_TITLE_SUFFIX}`;
}

// Prompt metadata also feeds the catalog. In search titles, drop an optional
// tagline or redundant "Prompt" before the tool name only when space is tight.
/** @param {{ title: string, metaTitle?: string }} prompt */
export function promptSeoTitle({ metaTitle, title }) {
  const preferred = metaTitle || title;
  if (renderedSeoTitle(preferred).length <= SEO_TITLE_MAX) return preferred;
  const [headline] = preferred.split(' — ');
  if (headline.length <= SEO_TITLE_BUDGET) return headline;
  return headline.replace(' Prompt for ', ' for ');
}
