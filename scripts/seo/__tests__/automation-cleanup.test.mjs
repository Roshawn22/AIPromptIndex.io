import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'yaml';

const repoUrl = new URL('../../../', import.meta.url);

function readRepoFile(relativePath) {
  return fs.readFileSync(new URL(relativePath, repoUrl), 'utf8');
}

test('deterministic SEO pulls do not depend on removed AI or Medium automation', () => {
  const packageJson = JSON.parse(readRepoFile('package.json'));
  const dailyWorkflow = readRepoFile('.github/workflows/seo-data-pull.yml');
  const envExample = readRepoFile('.env.example');

  assert.equal(packageJson.dependencies['@anthropic-ai/sdk'], undefined);
  assert.equal(packageJson.dependencies.marked, undefined);
  assert.equal(packageJson.scripts['seo:ops:ai'], undefined);
  assert.equal(packageJson.scripts['syndicate:medium'], undefined);

  for (const scriptName of ['seo:pull:daily', 'seo:pull:all', 'seo:pull:hybrid']) {
    assert.ok(packageJson.scripts[scriptName]);
    assert.doesNotMatch(packageJson.scripts[scriptName], /anthropic|medium|syndicate/i);
  }

  assert.doesNotMatch(dailyWorkflow, /anthropic|medium|syndicat/i);
  assert.match(dailyWorkflow, /permissions:\n  contents: read\n  issues: write/);
  assert.match(dailyWorkflow, /Pull SEO Data \(GSC \+ GA4 \+ Bing \+ OpenSEO \+ Ahrefs\)/);
  assert.match(dailyWorkflow, /DATAFORSEO_API_KEY/);
  assert.match(dailyWorkflow, /OPENSEO_API_KEY/);
  assert.match(dailyWorkflow, /npm run seo:pull:openseo/);
  assert.doesNotMatch(envExample, /ANTHROPIC_API_KEY|ANTHROPIC_SEO_MODEL|MEDIUM_API_TOKEN/);
  assert.match(envExample, /DATAFORSEO_API_KEY=/);
  assert.match(envExample, /OPENSEO_API_KEY=/);

  const weeklyWorkflow = readRepoFile('.github/workflows/seo-weekly.yml');
  const monthlyWorkflow = readRepoFile('.github/workflows/seo-monthly.yml');
  assert.match(weeklyWorkflow, /Weekly SEO Deep Pull \(OpenSEO \+ Ahrefs\)/);
  assert.match(monthlyWorkflow, /Monthly SEO Research Pull \(OpenSEO\)/);
  assert.match(packageJson.scripts['seo:pull:daily'], /seo:pull:openseo/);
  assert.doesNotMatch(packageJson.scripts['seo:pull:daily'], /seo:pull:ahrefs/);

  assert.equal(fs.existsSync(new URL('.github/workflows/seo-ai-ops.yml', repoUrl)), false);
  assert.equal(fs.existsSync(new URL('scripts/seo/run-ai-ops.mjs', repoUrl)), false);
  assert.equal(fs.existsSync(new URL('scripts/seo/syndicate-medium.mjs', repoUrl)), false);

  for (const workflow of [
    '.github/workflows/seo-data-pull.yml',
    '.github/workflows/seo-weekly.yml',
    '.github/workflows/seo-monthly.yml',
  ]) {
    assert.equal(fs.existsSync(new URL(workflow, repoUrl)), true);
  }
});

const scheduledPulls = {
  'seo-data-pull': ['ahrefs', 'brand-radar'],
  'seo-weekly': ['ahrefs', 'ahrefs-backlinks-deep', 'brand-radar', 'ahrefs-site-audit', 'ahrefs-rank-tracker'],
  'seo-monthly': ['ahrefs-batch-analysis'],
};

for (const [workflow, expected] of Object.entries(scheduledPulls)) {
  test(`${workflow} gates every paid Ahrefs command on the matching preflight result`, () => {
    const { jobs } = parse(readRepoFile(`.github/workflows/${workflow}.yml`));
    const commands = [];
    const schedule = workflow === 'seo-data-pull' ? 'run_pull' : 'run';
    for (const step of Object.values(jobs).flatMap((job) => job.steps)) {
      for (const [, command] of (step.run || '').matchAll(/seo:pull:(ahrefs[\w-]*|brand-radar)\b/g)) {
        commands.push(command);
        const gate = command === 'ahrefs-site-audit' ? 'can_run_ahrefs_site_audit'
          : command === 'ahrefs-rank-tracker' ? 'can_run_ahrefs_rank_tracker' : 'can_run_ahrefs';
        assert.equal(step.if, `steps.gate.outputs.${schedule} == 'true' && steps.preflight.outputs.${gate} == 'true'`, command);
        if (command === 'ahrefs-site-audit') {
          assert.equal(step.run.trim(), 'npm run seo:pull:ahrefs-site-audit -- --mode=overview');
        }
      }
    }
    assert.deepEqual(commands.sort(), [...expected].sort());
  });
}

test('Bing inherits the wildcard exclusions and content signal', () => {
  const robots = readRepoFile('public/robots.txt');
  assert.doesNotMatch(robots, /^User-agent:\s*(?:bingbot|bingpreview)\s*$/im);
  const general = robots.split(/\n\n/).find((group) => group.startsWith('User-agent: *'));
  assert.match(general, /^Disallow: \/api\/$/m);
  assert.match(general, /^Disallow: \/404$/m);
  assert.match(general, /^Content-Signal: search=yes/m);
});

test('failed Bing pulls reach the blocked endpoint issue even though other sources continue', () => {
  const { jobs } = parse(readRepoFile('.github/workflows/seo-data-pull.yml'));
  const steps = jobs['data-pull'].steps;
  const bing = steps.find((step) => step.run === 'npm run seo:pull:bing');
  assert.equal(bing.id, 'pull_bing');
  const alert = steps.find((step) => step.env?.BLOCKED_ENDPOINTS);
  assert.match(alert.if, /steps\.pull_bing\.outcome == 'failure'/);
  assert.equal(alert.env.BING_OUTCOME, '${{ steps.pull_bing.outcome }}');
  assert.match(alert.with.script, /BING_OUTCOME === 'failure'.*bing\.webmaster/);
});

test('production sends the sitemap once and surfaces IndexNow failures', () => {
  const { scripts } = JSON.parse(readRepoFile('package.json'));
  assert.equal(scripts['seo:submit:indexnow:live'], 'node scripts/seo/submit-indexnow.mjs --from-sitemap');
  const { jobs } = parse(readRepoFile('.github/workflows/production-release.yml'));
  const submissions = jobs.release.steps.filter((step) => step.run?.includes('seo:submit:indexnow'));
  assert.equal(submissions.length, 1);
  assert.equal(submissions[0].run, 'npm run seo:submit:indexnow:live');
  assert.ok(!submissions[0]['continue-on-error']);
});
