import type { APIRoute } from 'astro';
import { buildFindAndCustomizeSkillMarkdown } from '../../../lib/agentSkillDoc';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const content = buildFindAndCustomizeSkillMarkdown(siteUrl);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
