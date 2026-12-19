import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dailyPrompt, homepageOrder, promptParts } from '../../../src/lib/library.ts';

const dir = new URL('../../../src/data/prompts/', import.meta.url);
const catalog = readdirSync(dir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(new URL(file, dir), 'utf8')));
const preview = (p, values) =>
  promptParts(p, values)
    .map((part) => part.text)
    .join('');

test('every catalog prompt is copied verbatim until edited and every variable has a field', () => {
  assert.ok(catalog.length);
  for (const p of catalog) {
    assert.equal(preview(p, {}), p.promptText, p.slug);
    const slots = promptParts(p, {})
      .map((part) => part.name)
      .filter(Boolean);
    for (const v of p.variables) assert.ok(slots.includes(v.name), p.slug + ' ' + v.name);
  }
});
test('repeated placeholders preserve literal user input and never expand other fields inside it', () => {
  const p = { promptText: '[ONE]\n[TWO] [ONE] [OTHER]', variables: [{ name: 'ONE' }, { name: 'TWO' }] };
  assert.equal(preview(p, { ONE: '  ' }), p.promptText);
  assert.equal(preview(p, { ONE: '$& [TWO]', TWO: 'ok' }), '$& [TWO]\nok $& [TWO] [OTHER]');
});
test('the daily selection is independent of homepage ordering', () => {
  const ordered = [...catalog].sort(homepageOrder);
  assert.equal(dailyPrompt(ordered).slug, dailyPrompt(catalog).slug);
  assert.equal(ordered[0].slug, 'blog-post-outline-generator');
});
