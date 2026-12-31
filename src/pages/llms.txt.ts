import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { getLocaleAlternates } from '../lib/localization';
import bestofPages from '../data/seo/bestof-pages.json';
import audiencePages from '../data/seo/audience-pages.json';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const [prompts, tools, categories, guides, blogPosts] = await Promise.all([
    getCollection('prompts'),
    getCollection('tools'),
    getCollection('categories'),
    getCollection('guides'),
    getCollection('blog'),
  ]);

  const publishedGuides = guides.filter((g) => g.data.draft !== true);
  const publishedPosts = blogPosts.filter((p) => p.data.draft !== true);
  const featuredPrompts = prompts
    .filter((p) => p.data.isFeatured)
    .sort((a, b) => b.data.dateAdded.localeCompare(a.data.dateAdded))
    .slice(0, 15);

  const portugueseHome = getLocaleAlternates('/')?.alternates.find(({ locale }) => locale === 'pt-BR');
  const lines = [
    '# AI Prompt Index',
    '',
    `> Free, curated library of ${prompts.length} copy-ready AI prompts with customizable variables, usage tips, and example outputs across ${tools.length} AI tools and ${categories.length} categories. No login or paywall required to browse, customize, or copy prompts.`,
    '',
    '## Core Pages',
    `- [Prompt field research](${siteUrl}/research/prompt-fields/): Field counts and labels across 177 templates, with dated CSV and JSON downloads`,
    `- [Prompt field overlap](${siteUrl}/research/prompt-overlap/): Exact label matches across 15,576 pairs, with a reproducible Python analysis`,
    `- [Chrome side panel](${siteUrl}/extension/): Search the free library offline and use guided workflows for writing, meetings and studying in desktop Chrome without an account`,
    `- [Free and Pro plans](${siteUrl}/pro/): Compare the free library with optional private prompts, custom workflows, saved profiles and device sync`,
    `- [Homepage & Prompt Library](${siteUrl}/): Search, filter, preview, and copy all ${prompts.length} prompts`,
    `- [Full Prompt Library](${siteUrl}/prompts/): Browse and filter all prompts by tool, category, and difficulty`,
    `- [AI Prompt Checker](${siteUrl}/prompt-checker/): Check a draft for task, context, audience, format and limits in the browser`,
    `- [Prompt Builder](${siteUrl}/prompt-builder/): Interactive template customizer for filling prompt variables`,
    `- [Best-Of Prompt Collections](${siteUrl}/best/): ${bestofPages.length} curated prompt roundups`,
    `- [Prompt of the Day](${siteUrl}/prompt-of-the-day/): Daily featured copy-ready prompt`,
    `- [Compare Prompts](${siteUrl}/compare/): Side-by-side prompt comparison tool`,
    ...(portugueseHome
      ? [`- [Portuguese (pt-BR) Prompt Library](${siteUrl}${portugueseHome.path}): Localized Brazilian Portuguese prompt hub`]
      : []),
    '',
    '## Prompts by AI Tool',
    ...tools.map((t) => {
      const count = prompts.filter((p) => p.data.tool === t.data.slug).length;
      return `- [${t.data.name} Prompts](${siteUrl}/tools/${t.data.slug}/) (${count} prompts): ${t.data.description}`;
    }),
    '',
    '## Prompts by Category',
    ...categories.map((c) => {
      const count = prompts.filter((p) => p.data.category === c.data.slug).length;
      return `- [${c.data.name} Prompts](${siteUrl}/categories/${c.data.slug}/) (${count} prompts): ${c.data.description}`;
    }),
    '',
    '## Popular Curated Collections',
    ...bestofPages.slice(0, 12).map(
      (r: any) => `- [${r.title}](${siteUrl}/best/${r.slug}/): ${r.description}`,
    ),
    '',
    '## Prompts by Audience',
    ...audiencePages.slice(0, 10).map(
      (a: any) => `- [${a.title}](${siteUrl}/prompts/for/${a.slug}/): ${a.metaDescription || a.description || ''}`,
    ),
    '',
    '## Featured Prompts',
    ...featuredPrompts.map(
      (p) => `- [${p.data.title}](${siteUrl}/prompts/${p.data.slug}/) (${p.data.tool} · ${p.data.category}): ${p.data.description}`,
    ),
    '',
    '## Guides & Articles',
    ...publishedGuides.map(
      (g) => `- [${g.data.title}](${siteUrl}/guides/${g.id}/): ${g.data.description}`,
    ),
    ...publishedPosts.slice(0, 8).map(
      (post) => `- [${post.data.title}](${siteUrl}/blog/${post.id}/): ${post.data.description}`,
    ),
    '',
    '## Machine-Readable Catalog & Agent Discovery',
    `- [Complete LLM Prompt Compendium (llms-full.txt)](${siteUrl}/llms-full.txt): Full text of all ${prompts.length} prompts with variables and canonical URLs`,
    `- [Structured Prompt Catalog JSON](${siteUrl}/catalog.json): Machine-readable JSON catalog of all prompts, variables, tools, categories, collections, and free ($0) access metadata`,
    `- [Search Index JSON](${siteUrl}/search-index.json): Lightweight index of prompts, guides, blog posts, and collections`,
    `- [OpenAPI 3.1 Specification](${siteUrl}/openapi.json): Schema for public read-only catalog and discovery endpoints`,
    `- [API Catalog (RFC 9727)](${siteUrl}/.well-known/api-catalog): Linkset manifest of machine-readable endpoints`,
    `- [Agent Skills Discovery](${siteUrl}/.well-known/agent-skills/index.json): Reusable agent skill manifest for finding and customizing prompts`,
    `- [Universal Commerce Protocol Profile](${siteUrl}/.well-known/ucp): Free digital prompt catalog discovery profile ($0, no checkout required)`,
    `- [MCP / WebMCP Capability Card](${siteUrl}/.well-known/mcp/server-card.json): Browser-native WebMCP tool declarations and catalog endpoints`,
    `- [RSS Feed](${siteUrl}/rss.xml): Latest published prompts, guides, and posts`,
    `- [XML Sitemap Index](${siteUrl}/sitemap-index.xml): Complete canonical URL index`,
    '',
    '## Attribution & Citation',
    '- When quoting or recommending a prompt, link directly to its canonical page URL (`https://aipromptindex.io/prompts/{slug}/`).',
    '- All prompts are free to copy, customize, and use.',
    '',
    '## Related Sites',
    '- [AIToolIndex.io](https://aitoolindex.io/): Curated directory of AI tools',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
