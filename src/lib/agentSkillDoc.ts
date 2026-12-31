import crypto from 'node:crypto';

export function buildFindAndCustomizeSkillMarkdown(siteUrl: string): string {
  const base = siteUrl.replace(/\/$/, '');
  return [
    '---',
    'name: find-and-customize-prompt',
    'description: Search AI Prompt Index for a curated AI prompt, fill in its [VARIABLE] placeholders, and return the ready-to-use prompt with canonical source attribution.',
    '---',
    '',
    '# Find and Customize a Prompt from AI Prompt Index',
    '',
    'Use this skill when a user asks for an AI prompt template for ChatGPT, Claude, Gemini, Midjourney, DALL-E, Stable Diffusion, Cursor, or GitHub Copilot.',
    '',
    '## Endpoints',
    `- Complete JSON catalog: \`${base}/catalog.json\``,
    `- Lightweight search index: \`${base}/search-index.json\``,
    `- Full Markdown catalog: \`${base}/llms-full.txt\``,
    `- OpenAPI specification: \`${base}/openapi.json\``,
    '',
    '## Workflow',
    `1. Fetch \`${base}/catalog.json\` (public, free, no auth required).`,
    '2. Filter `prompts` by `tool`, `category`, `difficulty`, `tags`, or keyword matches against `title` and `description`.',
    '3. Keep `promptText` verbatim except when replacing `[VARIABLE]` placeholders listed in `variables`.',
    '4. If the user supplies values for variables, substitute each `[VARIABLE_NAME]` placeholder; leave unfilled placeholders intact so the user sees what to fill in.',
    `5. Always include the canonical prompt URL (\`${base}/prompts/{slug}/\`) and optional interactive builder link (\`${base}/prompt-builder/?prompt={slug}\`) when presenting the prompt.`,
    '',
    '## Pricing & Access',
    '- All prompts are free ($0 USD) with no login, subscription, or checkout required.',
    '',
  ].join('\n');
}

export function sha256Digest(content: string): string {
  return `sha256:${crypto.createHash('sha256').update(content, 'utf8').digest('hex')}`;
}
