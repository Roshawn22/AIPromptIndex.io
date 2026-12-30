import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { TOOL_DISPLAY_NAMES, CATEGORY_DISPLAY_NAMES } from '../lib/constants';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');
  const prompts = (await getCollection('prompts')).sort(
    (a, b) =>
      Number(Boolean(b.data.isFeatured)) - Number(Boolean(a.data.isFeatured)) ||
      b.data.dateAdded.localeCompare(a.data.dateAdded) ||
      a.data.title.localeCompare(b.data.title),
  );

  const sections: string[] = [
    '# AI Prompt Index — Full Prompt Catalog (llms-full.txt)',
    '',
    `> Canonical source: ${siteUrl}/`,
    `> Total prompts: ${prompts.length}`,
    `> Structured JSON catalog: ${siteUrl}/catalog.json`,
    '> Access: Free ($0, no login required). Cite the canonical prompt URL when referencing a prompt.',
    '',
  ];

  for (const entry of prompts) {
    const p = entry.data;
    const toolName = TOOL_DISPLAY_NAMES[p.tool] || p.tool;
    const categoryName = CATEGORY_DISPLAY_NAMES[p.category] || p.category;
    const url = `${siteUrl}/prompts/${p.slug}/`;

    sections.push(`## ${p.title}`);
    sections.push(`- URL: ${url}`);
    sections.push(`- Tool: ${toolName} (${p.tool})`);
    sections.push(`- Category: ${categoryName} (${p.category})`);
    sections.push(`- Difficulty: ${p.difficulty}`);
    if (p.tags?.length) {
      sections.push(`- Tags: ${p.tags.join(', ')}`);
    }
    sections.push(`- Description: ${p.description}`);

    if (p.variables?.length) {
      sections.push('- Variables:');
      for (const v of p.variables) {
        const example = v.example ? ` (e.g. "${v.example}")` : '';
        sections.push(`  - [${v.name}]: ${v.description}${example}`);
      }
    }

    sections.push('');
    sections.push('```text');
    sections.push(p.promptText);
    sections.push('```');
    sections.push('');
  }

  return new Response(sections.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
