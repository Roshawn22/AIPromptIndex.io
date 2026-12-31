import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const prompts = await getCollection('prompts');

  const profile = {
    ucp: {
      version: '2026-01-11',
      services: {
        'io.aipromptindex.catalog': {
          version: '1.0.0',
          spec: `${siteUrl}/openapi.json`,
          rest: {
            schema: `${siteUrl}/openapi.json`,
            endpoint: `${siteUrl}/catalog.json`,
          },
        },
      },
      capabilities: [
        {
          name: 'dev.ucp.shopping.catalog',
          version: '2026-01-11',
          spec: `${siteUrl}/openapi.json`,
          config: {
            catalog_url: `${siteUrl}/catalog.json`,
            search_index_url: `${siteUrl}/search-index.json`,
            llms_txt_url: `${siteUrl}/llms.txt`,
            llms_full_txt_url: `${siteUrl}/llms-full.txt`,
            item_count: prompts.length,
            pricing_model: 'free',
            currency: 'USD',
            default_price: '0.00',
            checkout_required: false,
            authentication_required: false,
          },
        },
      ],
    },
    merchant: {
      name: 'AI Prompt Index',
      url: `${siteUrl}/`,
      description:
        'Free, curated AI prompt library for ChatGPT, Claude, Gemini, Midjourney, DALL-E, Stable Diffusion, Cursor, and GitHub Copilot.',
      support_url: `${siteUrl}/contact/`,
      privacy_url: `${siteUrl}/privacy/`,
    },
  };

  return new Response(JSON.stringify(profile, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
