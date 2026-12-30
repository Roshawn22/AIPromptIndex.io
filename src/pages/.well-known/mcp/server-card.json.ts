import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');

  const card = {
    name: 'AI Prompt Index',
    description:
      'Curated library of free, copy-ready AI prompt templates with variable customization and canonical source links.',
    url: `${siteUrl}/`,
    version: '1.0.0',
    transport: {
      webmcp: {
        supported: true,
        registration: 'navigator.modelContext',
        tools: [
          {
            name: 'search_prompts',
            description: 'Search and filter AI Prompt Index prompts by query, tool, category, or difficulty.',
          },
          {
            name: 'get_prompt',
            description: 'Fetch a single prompt template by slug with its verbatim promptText, variables, and canonical URL.',
          },
          {
            name: 'render_prompt_template',
            description: 'Render a prompt template by substituting [VARIABLE] placeholders with user-supplied values.',
          },
          {
            name: 'list_prompt_facets',
            description: 'List all available AI tools, categories, collections, and prompt counts.',
          },
        ],
      },
      http: {
        catalog: `${siteUrl}/catalog.json`,
        searchIndex: `${siteUrl}/search-index.json`,
        openApi: `${siteUrl}/openapi.json`,
        llmsTxt: `${siteUrl}/llms.txt`,
        llmsFullTxt: `${siteUrl}/llms-full.txt`,
        agentSkills: `${siteUrl}/.well-known/agent-skills/index.json`,
        ucpProfile: `${siteUrl}/.well-known/ucp`,
      },
    },
    authentication: {
      required: false,
      type: 'none',
    },
  };

  return new Response(JSON.stringify(card, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
