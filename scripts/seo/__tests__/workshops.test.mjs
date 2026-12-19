import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { changedPassage } from '../../../src/lib/prompt-diff.ts';

const data = path => JSON.parse(fs.readFileSync(new URL('../../../src/data/' + path + '.json', import.meta.url), 'utf8'));

test('workshops have unique copy actions, complete tables and working template links', () => {
  const workshops = data('seo/prompt-workshops');
  const slugs = new Set(data('seo/cover-letter-examples').map(p => p.slug));
  for (const [key, count] of Object.entries({
    'seo-prompts': 6, 'chatgpt-business-prompts': 4, 'resume-ai-prompts': 4, claude: 3,
  })) {
    const w = workshops[key];
    assert.equal(data('prompts/' + w.template).slug, w.template);
    assert.equal(w.prompts.length, count);
    assert.ok(w.rows.length && w.rows.every(row => row.length === w.columns.length));
    for (const p of w.prompts) {
      assert.ok(!slugs.has(p.slug) && p.title);
      slugs.add(p.slug);
      assert.match(p.promptText, /\[[A-Z ,]+\]/);
    }
  }
  const [price, cost, diy] = workshops['seo-prompts'].rows;
  assert.equal(+price[1] + +cost[1] + +diy[1], 260);
  assert.equal(+price[2] + +cost[2] + +diy[2], 9);
  for (const [n, sales, costs, balance] of workshops['chatgpt-business-prompts'].rows) {
    assert.equal(sales, '$' + n * 35);
    assert.equal(costs, '$' + (n * 11 + 180));
    assert.equal(Number(balance.replace('$', '').replace('−','-')), n * 24 - 180);
  }
});

test('draft comparison preserves repeated words, whitespace, punctuation and Unicode', () => {
  for (const [a, b, removed, added] of [
    ['keep', 'keep', '', ''],
    ['a a', 'a', ' a', ''],
    ['one', 'one more', '', ' more'],
    ['a\nb', 'a b', '\n', ' '],
    ['Read 👋 now.', 'Read 📕 now.', '👋', '📕'],
    ['It is red.', 'It is blue!', 'red.', 'blue!'],
    ['', 'a', '', 'a'],
    ['abc', 'Zabc', 'abc', 'Zabc'],
    ['a '.repeat(50000) + 'end', 'a '.repeat(50000) + 'new', 'end', 'new'],
  ]) assert.deepEqual(changedPassage(a, b), { removed, added });
});
