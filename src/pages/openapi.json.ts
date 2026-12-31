import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');

  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'AI Prompt Index Public Prompt Catalog API',
      version: '1.0.0',
      summary: 'Read-only machine-readable prompt catalog and discovery endpoints for AI Prompt Index',
      description:
        'Public, unauthenticated, free ($0) read-only endpoints exposing curated AI prompt templates, variables, tools, categories, collections, and LLM context documents.',
      contact: {
        name: 'AI Prompt Index',
        url: `${siteUrl}/contact/`,
      },
    },
    servers: [
      {
        url: siteUrl,
        description: 'Production static catalog',
      },
    ],
    paths: {
      '/catalog.json': {
        get: {
          operationId: 'getPromptCatalog',
          summary: 'Get complete structured AI prompt catalog',
          description:
            'Returns all curated AI prompts with verbatim promptText, variable definitions, tools, categories, collections, and free ($0) offer metadata.',
          responses: {
            '200': {
              description: 'Complete prompt catalog JSON',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['schemaVersion', 'provider', 'access', 'counts', 'prompts'],
                    properties: {
                      schemaVersion: { type: 'string' },
                      generatedAt: { type: 'string', format: 'date-time' },
                      counts: {
                        type: 'object',
                        properties: {
                          prompts: { type: 'integer' },
                          tools: { type: 'integer' },
                          categories: { type: 'integer' },
                          collections: { type: 'integer' },
                        },
                      },
                      prompts: {
                        type: 'array',
                        items: {
                          type: 'object',
                          required: ['slug', 'title', 'url', 'tool', 'category', 'promptText'],
                          properties: {
                            slug: { type: 'string' },
                            title: { type: 'string' },
                            description: { type: 'string' },
                            url: { type: 'string', format: 'uri' },
                            tool: { type: 'string' },
                            category: { type: 'string' },
                            difficulty: { type: 'string' },
                            promptText: { type: 'string' },
                            variables: { type: 'array', items: { type: 'object' } },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/search-index.json': {
        get: {
          operationId: 'getSearchIndex',
          summary: 'Get lightweight search index',
          description: 'Returns a compact JSON list of prompts, guides, blog posts, and collections for fast client or agent search.',
          responses: {
            '200': {
              description: 'Search index array',
              content: {
                'application/json': {
                  schema: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
      },
      '/llms.txt': {
        get: {
          operationId: 'getLlmsSummary',
          summary: 'Get concise Markdown site overview for LLMs',
          responses: {
            '200': {
              description: 'Markdown site index',
              content: { 'text/plain': { schema: { type: 'string' } } },
            },
          },
        },
      },
      '/llms-full.txt': {
        get: {
          operationId: 'getLlmsFullCatalog',
          summary: 'Get full Markdown compendium of every prompt',
          responses: {
            '200': {
              description: 'Full Markdown prompt compendium',
              content: { 'text/plain': { schema: { type: 'string' } } },
            },
          },
        },
      },
      '/rss.xml': {
        get: {
          operationId: 'getRssFeed',
          summary: 'Get RSS feed of recent prompts, guides, and blog posts',
          responses: {
            '200': {
              description: 'RSS 2.0 XML feed',
              content: { 'application/xml': { schema: { type: 'string' } } },
            },
          },
        },
      },
    },
  };

  return new Response(JSON.stringify(spec, null, 2), {
    headers: {
      'Content-Type': 'application/openapi+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
