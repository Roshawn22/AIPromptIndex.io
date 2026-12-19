import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { generateIdentity, identityToRecipient } from 'age-encryption';

const repo = path.resolve(import.meta.dirname, '../../..');
for (const name of ['seo-data-pull', 'seo-weekly', 'seo-monthly']) {
  test(name + ' uploads only the sealed file, including on partial runs', () => {
    const yaml = fs.readFileSync(path.join(repo, '.github/workflows', name + '.yml'), 'utf8');
    const steps = Object.values(parse(yaml).jobs).flatMap(job => job.steps);
    const uploads = steps.filter(step => step.uses?.startsWith('actions/upload-artifact@'));
    assert.equal(uploads.length, 1);
    const [upload] = uploads;
    assert.equal(upload.with.path, '${{ runner.temp }}/reports.tar.gz.age');
    assert.equal(upload.with['if-no-files-found'], 'error');
    assert.equal(upload.if, "always() && steps.encrypt.outcome == 'success'");
    const seal = steps.find(step => step.id === 'encrypt');
    assert.ok(steps.indexOf(seal) < steps.indexOf(upload));
    assert.match(seal.if, /^always\(\) && steps\.gate\.outputs\.run(_pull)? == 'true'$/);
    assert.match(seal.run, /set -euo pipefail/);
    assert.ok(seal.run.includes('tar -C output/seo -czf - . | node scripts/seo/protect-archive.mjs seal "$RUNNER_TEMP/reports.tar.gz.age"'));
    for (const step of steps.filter(step => step.run?.includes('npm run seo:'))) {
      assert.equal(step.shell, 'bash scripts/seo/private-step.sh {0}', step.name);
    }
  });
}

test('encrypted reports round trip and a different identity cannot open them', async (t) => {
  const dir = fs.mkdtempSync(path.join(repo, '.archive-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const script = path.join(dir, 'protect-archive.mjs');
  fs.copyFileSync(path.join(repo, 'scripts/seo/protect-archive.mjs'), script);
  const key = path.join(dir, 'key');
  const id = await generateIdentity();
  fs.writeFileSync(key, id, { mode: 0o600 });
  fs.writeFileSync(path.join(dir, 'recipient.txt'), await identityToRecipient(id));
  const run = (action, input) => spawnSync(process.execPath, [script, action, path.join(dir, 'report.age')], {
    input, env: { ...process.env, SEO_IDENTITY_FILE: key },
  });
  const sample = Buffer.from('synthetic search query\x00\xff');
  assert.notEqual(run('seal', Buffer.alloc(0)).status, 0);
  assert.equal(run('seal', sample).status, 0);
  assert.ok(!fs.readFileSync(path.join(dir, 'report.age')).includes(sample));
  assert.deepEqual(run('open').stdout, sample);
  fs.writeFileSync(key, await generateIdentity());
  const wrongKey = run('open');
  assert.notEqual(wrongKey.status, 0);
  assert.equal(wrongKey.stdout.length, 0);
});

test('private steps preserve failures and keep both output streams private', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'private-step-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const script = path.join(dir, 'step.sh');
  fs.writeFileSync(script, 'echo private-query; echo private-query >&2; exit 17');
  const r = spawnSync('bash', ['scripts/seo/private-step.sh', script], { cwd: repo, encoding: 'utf8' });
  assert.equal(r.status, 17);
  assert.doesNotMatch(r.stdout + r.stderr, /private-query/);
});
