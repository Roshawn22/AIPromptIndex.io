import type { APIRoute } from 'astro';
import { buildFindAndCustomizeSkillMarkdown, sha256Digest } from '../../../lib/agentSkillDoc';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const skillMarkdown = buildFindAndCustomizeSkillMarkdown(siteUrl);

  const manifest = {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: 'find-and-customize-prompt',
        type: 'skill-md',
        description:
          'Search AIPromptIndex.io for a curated AI prompt, customize its [VARIABLE] placeholders, and return the copy-ready prompt with canonical attribution.',
        url: `${siteUrl}/agent-skills/find-and-customize-prompt/SKILL.md`,
        digest: sha256Digest(skillMarkdown),
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
