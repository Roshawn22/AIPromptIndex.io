import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { zipSync } from 'fflate';
import sharp from 'sharp';
import { workflows } from '../extension/workflows.js';

const { prompts } = JSON.parse(await readFile('dist/catalog.json', 'utf8'));
const catalog = prompts.map(({ slug, title, promptText, toolName, categoryName, variables, tags, tips }) => ({
  slug, title, promptText, toolName, categoryName, variables, tags, tip: tips[0],
}));
for (const [slug, workflow] of Object.entries(workflows)) {
  const entry = catalog.find(p => p.slug === slug);
  if (!entry || workflow.steps.length !== workflow.prompts.length + 1) throw Error('Invalid workflow: ' + slug);
  for (const match of workflow.prompts.join(' ').matchAll(/\[([A-Z_0-9 ]+)\]/g)) {
    if (!entry.variables.some(v => v.name === match[1])) throw Error('Unknown field in ' + slug + ': ' + match[1]);
  }
}
const files = { 'catalog.json': Buffer.from(JSON.stringify(catalog)) };
for (const name of ['manifest.json', 'panel.js', 'panel.html', 'panel.css', 'pro.js', 'background.js', 'workflows.js']) {
  files[name] = await readFile('extension/' + name);
}
for (const size of [16, 32, 48, 128]) {
  files[size + '.png'] = await sharp('public/favicon.svg', { density: 384 }).resize(size).png().toBuffer();
}
const output = 'output/ai-prompt-index';
await mkdir(output, { recursive: true });
for (const [name, file] of Object.entries(files)) await writeFile(output + '/' + name, file);
await writeFile(output + '.zip', zipSync(files));
console.log('Built ' + output + '.zip with ' + catalog.length + ' prompts.');
