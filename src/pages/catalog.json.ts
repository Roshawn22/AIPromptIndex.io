import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { TOOL_DISPLAY_NAMES, CATEGORY_DISPLAY_NAMES } from '../lib/constants';
import bestofPages from '../data/seo/bestof-pages.json';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const [prompts, tools, categories] = await Promise.all([
    getCollection('prompts'),
    getCollection('tools'),
    getCollection('categories'),
  ]);

  const sortedPrompts = [...prompts].sort(
    (a, b) =>
      Number(Boolean(b.data.isFeatured)) - Number(Boolean(a.data.isFeatured)) ||
      b.data.dateAdded.localeCompare(a.data.dateAdded) ||
      a.data.title.localeCompare(b.data.title),
  );

  const catalog = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    provider: {
      name: 'AI Prompt Index',
      url: `${siteUrl}/`,
      description:
        'A free, curated catalog of copy-ready AI prompts with customizable variables for ChatGPT, Claude, Gemini, Midjourney, DALL-E, Stable Diffusion, Cursor, and GitHub Copilot.',
    },
    access: {
      isAccessibleForFree: true,
      price: 0,
      priceCurrency: 'USD',
      authenticationRequired: false,
      checkoutRequired: false,
      attributionUrlPattern: `${siteUrl}/prompts/{slug}/`,
    },
    counts: {
      prompts: sortedPrompts.length,
      tools: tools.length,
      categories: categories.length,
      collections: bestofPages.length,
    },
    tools: tools.map((t) => ({
      slug: t.data.slug,
      name: t.data.name,
      description: t.data.description,
      url: `${siteUrl}/tools/${t.data.slug}/`,
      promptCount: sortedPrompts.filter((p) => p.data.tool === t.data.slug).length,
    })),
    categories: categories.map((c) => ({
      slug: c.data.slug,
      name: c.data.name,
      description: c.data.description,
      url: `${siteUrl}/categories/${c.data.slug}/`,
      promptCount: sortedPrompts.filter((p) => p.data.category === c.data.slug).length,
    })),
    collections: bestofPages.map((r: any) => ({
      slug: r.slug,
      title: r.title,
      description: r.description,
      url: `${siteUrl}/best/${r.slug}/`,
    })),
    prompts: sortedPrompts.map((entry) => {
      const p = entry.data;
      const url = `${siteUrl}/prompts/${p.slug}/`;
      return {
        id: p.slug,
        slug: p.slug,
        title: p.title,
        description: p.description,
        url,
        builderUrl: `${siteUrl}/prompt-builder/?prompt=${encodeURIComponent(p.slug)}`,
        tool: p.tool,
        toolName: TOOL_DISPLAY_NAMES[p.tool] || p.tool,
        category: p.category,
        categoryName: CATEGORY_DISPLAY_NAMES[p.category] || p.category,
        difficulty: p.difficulty,
        isFeatured: Boolean(p.isFeatured),
        tags: p.tags || [],
        variables: (p.variables || []).map((v: any) => ({
          name: v.name,
          placeholder: `[${v.name}]`,
          description: v.description,
          example: v.example || null,
        })),
        promptText: p.promptText,
        tips: p.tips || [],
        exampleOutput: p.exampleOutput || null,
        dateAdded: p.dateAdded,
        lastUpdated: p.lastUpdated || p.dateAdded,
        offer: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url,
        },
      };
    }),
  };

  return new Response(JSON.stringify(catalog), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
