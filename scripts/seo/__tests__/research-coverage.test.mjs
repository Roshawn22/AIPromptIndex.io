import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parse } from 'yaml';
import { coverage } from '../report-coverage.mjs';
import { ahrefsRows } from '../_shared.mjs';
import { research } from '../openseo-research.mjs';

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-coverage-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const dir = path.join(cwd, 'output/seo/2026-12-22');
  fs.mkdirSync(dir, { recursive: true });
  const write = (name, value) => fs.writeFileSync(path.join(dir, name + '.json'),
    JSON.stringify({ generatedAt: '2026-12-22T15:00:00Z', ...value }));
  const run = (script, ...args) => {
    const out = spawnSync(process.execPath, [path.resolve(import.meta.dirname, '../' + script + '.mjs'),
      ...args, '--date=2026-12-22'], { cwd, env: {}, encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    return out.stdout;
  };
  return { write, run, dir };
}

test('legacy envelopes work but unknown shapes cannot become successful empty arrays', () => {
  for (const key of ['pages', 'rows', 'data']) assert.deepEqual(ahrefsRows({ [key]: [] }, 'pages'), []);
  for (const value of [null, {}, { pages: {} }, { pages: [null] }]) assert.throws(() => ahrefsRows(value, 'pages'));
});

test('report checks distinguish zero gaps, missing inputs, stale dates, duplicates and expected empty tables', t => {
  const { write, dir, run } = fixture(t);
  write('openseo-overview', { source: 'openseo-mcp' });
  write('openseo-keywords', { rows: [{}] });
  write('openseo-top-pages', { rows: [{}] });
  assert.equal(coverage(dir, 'monthly', '2026-12-22').status, 'ok');
  write('openseo-keyword-ideas', { rows: [{ keyword: 'test' }, { keyword: 'TEST ' }] });
  write('keyword-gaps', { summary: { ownKeywordsCount: 1, totalCompetitorKeywords: 1, gapsFound: 0 }, gaps: [] });
  write('ahrefs-competitors', { rows: [] });
  write('brand-radar', { status: 'unknown', warnings: ['private-error'] });
  write('openseo-keywords', { generatedAt: '2026-11-22', rows: [{}] });
  const names = coverage(dir, 'weekly', '2026-12-22').findings.map(r => r.name);
  for (const bad of ['openseo-keyword-ideas', 'brand-radar', 'openseo-keywords', 'ahrefs-keywords']) assert.ok(names.includes(bad));
  assert.ok(!names.includes('keyword-gaps') && !names.includes('ahrefs-competitors'));
  const log = run('report-coverage', 'weekly');
  assert.match(log, /::warning::/);
  assert.doesNotMatch(log, /private-error|brand-radar|ahrefs-keywords/);
});

test('gap analysis rejects missing baselines, self, duplicate ranks and unrelated terms', t => {
  const { write, run, dir } = fixture(t);
  const analyze = () => {
    run('keyword-gap-analysis');
    return JSON.parse(fs.readFileSync(path.join(dir, 'keyword-gaps.json')));
  };
  write('openseo-competitors', { rows: [{ domain: 'other.test' }, { domain: 'aipromptindex.io' }] });
  const row = { domain: 'other.test', best_position: 4, keyword: 'AI prompts', volume: 120 };
  write('openseo-competitor-keywords', { rows: [row, { ...row, best_position: 1 },
    { ...row, keyword: 'AI chatbot' }, { ...row, keyword: 'paid training' },
    { ...row, keyword: 'email prompts' }, { ...row, domain: 'aipromptindex.io', keyword: 'self prompts' }] });
  assert.equal(analyze().summary, null);
  write('openseo-keywords', { rows: [{ keyword: 'Email prompts' }] });
  const out = analyze();
  assert.equal(out.status, 'ok');
  assert.equal(out.gaps.length, 1);
  assert.equal(out.gaps[0].bestCompetitorPosition, 1);
  write('openseo-competitor-keywords', { rows: [] });
  assert.equal(analyze().status, 'unavailable');
});

test('failed and partial seed responses never appear as full research coverage', async () => {
  const warnings = [];
  const r = await research({ projectId: 'p', target: 'example.org', seeds: ['term', 'missing'],
    suggestionLimit: 10, competitorCap: 3, competitorKeywordLimit: 10, warnings,
    call: async name => {
      if (name === 'research_keywords') return { results: [{ seed: 'term', ok: true, partial: true, rows: [] }] };
      throw new Error('private detail');
    } });
  assert.equal(warnings.length, 3);
  assert.deepEqual(r.competitorKeywords, []);
  assert.doesNotMatch(JSON.stringify(warnings), /private detail/);
});

for (const [name, cadence] of [['data-pull', 'daily'], ['weekly', 'weekly'], ['monthly', 'monthly']]) {
  test(cadence + ' checks run even after partial failures, before encryption', () => {
    const workflow = parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../../.github/workflows/seo-' + name + '.yml'), 'utf8'));
    const steps = Object.values(workflow.jobs)[0].steps;
    const check = steps.find(s => s.run === 'node scripts/seo/report-coverage.mjs ' + cadence);
    assert.match(check.if, /^always\(\) && steps\.gate\.outputs\.run(_pull)? == 'true'$/);
    assert.ok(steps.indexOf(check) < steps.findIndex(s => s.id === 'encrypt'));
    assert.equal(steps.some(s => s.run === 'npm run seo:keyword-gaps'), cadence === 'weekly');
  });
}
