import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compareFields, groupBy, summarize, toCSV } from '../../../src/lib/prompt-research.ts';

const rows = JSON.parse(readFileSync(
  new URL('../../../src/data/research/prompt-fields-2026-12-19.json', import.meta.url), 'utf8',
));

test('the dated template snapshot supports the published findings', () => {
  assert.deepEqual(summarize(rows), { templates: 177, total: 857, median: 4 });
  assert.equal(new Set(rows.map(r => r.url)).size, rows.length);
  const frequency = new Map();
  for (const row of rows) {
    assert.match(row.url, /^https:\/\/aipromptindex\.io\/prompts\/[a-z0-9-]+\/$/);
    assert.equal(row.fields.length, row.field_count);
    assert.equal(new Set(row.fields).size, row.field_count);
    for (const name of row.fields) {
      assert.match(name, /^[A-Z0-9_]+$/);
      frequency.set(name, (frequency.get(name) ?? 0) + 1);
    }
    for (const value of Object.values(row)) assert.doesNotMatch(String(value), /^\s*[=+@-]/);
  }
  assert.equal(frequency.size, 602);
  assert.equal([...frequency.values()].filter(n => n === 1).length, 491);
  assert.equal(frequency.get('LANGUAGE'), Math.max(...frequency.values()));
  assert.equal(rows.filter(r => r.field_count === 4).length, 65);
  for (const [key, expected] of [
    ['category', { 'Image Generation': 6.5, Coding: 4 }],
    ['difficulty', { beginner: 4, advanced: 4 }],
    ['tool', {}],
  ]) {
    const groups = groupBy(rows, key);
    assert.equal(groups.reduce((sum, g) => sum + g.templates, 0), rows.length);
    assert.equal(groups.reduce((sum, g) => sum + g.total, 0), 857);
    for (const [name, median] of Object.entries(expected)) {
      assert.equal(groups.find(g => g.name === name)?.median, median);
    }
  }
});

test('CSV preserves quotes, commas, field boundaries and record endings', () => {
  const csv = toCSV([{ ...rows[0], title: 'Try "one", then two', fields: ['ONE', 'TWO'], field_count: 2 }]);
  assert.ok(csv.startsWith('title,url,tool,category,difficulty,field_count,fields\r\n"Try ""one"", then two",'));
  assert.ok(csv.endsWith(',"2","ONE|TWO"\r\n'));
});

test('overlap study counts each pair once, with distinct case-sensitive labels', () => {
  const pairs = compareFields(rows);
  assert.equal(pairs.length, 15576);
  assert.equal(new Set(pairs.map(p => [p.left.url, p.right.url].sort().join('|'))).size, pairs.length);
  for (const [same, expected] of [[true, [2242,375,72,10,4,0]], [false,[13334,265,12,0,0,0]]]) {
    assert.deepEqual(expected.map((_, min) =>
      pairs.filter(p => p.same === same && p.shared.length >= min).length), expected);
  }
  const [pair] = compareFields([{fields:['X','X','Y']},{fields:['X','X','y']}]);
  assert.deepEqual(pair.shared, ['X']);
});
