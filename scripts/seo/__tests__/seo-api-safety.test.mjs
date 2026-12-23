import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { fetchJson, getSemrushApiUnitsBalance } from '../_shared.mjs';

// Run the real CLI in an empty directory, without developer credentials or network access.
function runPull(t, script, { env = {}, args = [], respond }) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-mock-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const entry = new URL(`../${script}.mjs`, import.meta.url);
  const harness = `
    import fs from 'node:fs';
    const respond = ${respond.toString()};
    globalThis.fetch = async (input, options) => {
      const url = new URL(input);
      fs.appendFileSync('requests.txt', url.pathname + '\\n');
      if (url.hostname === 'app.openseo.so') {
        const { method, params } = JSON.parse(options.body);
        fs.appendFileSync('tools.txt', (params?.name || method) + '\\n');
      }
      return respond(url, options);
    };
    await import(${JSON.stringify(entry.href)});
  `;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', harness, script, '--date=fixture', ...args], {
    cwd, env, encoding: 'utf8', timeout: 10000,
  });
  assert.ifError(result.error);
  const log = path.join(cwd, 'requests.txt');
  return {
    ...result,
    tools: fs.existsSync(path.join(cwd, 'tools.txt'))
      ? fs.readFileSync(path.join(cwd, 'tools.txt'), 'utf8').trim().split('\n') : [],
    requests: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [],
    report: (name) => JSON.parse(fs.readFileSync(path.join(cwd, 'output/seo/fixture', name + '.json'), 'utf8')),
  };
}

const key = 'privateTestKey+&=/ abc';

test('keyed requests suppress reflected URLs, response bodies and transport errors', async (t) => {
  const url = new URL('https://example.test/stats');
  url.searchParams.set('apiKey', key);
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(`echo ${url} ${key}`, { status: 403 }));
  await assert.rejects(fetchJson(url), { message: 'Request failed (403) for https://example.test/stats' });
  fetchMock.mock.mockImplementation(async (input) => { throw new Error(String(input)); });
  const balance = await getSemrushApiUnitsBalance(key);
  assert.equal(balance.error, 'Request failed for https://www.semrush.com/users/countapiunits.html');
  fetchMock.mock.mockImplementation(async (input) => new Response(`API UNITS BALANCE IS ZERO ${input}`, { status: 403 }));
  const blocked = await getSemrushApiUnitsBalance(key);
  assert.equal(blocked.status, 'blocked');
  assert.doesNotMatch(blocked.error, /privateTestKey|key=/);
});

test('Bing never writes a key to logs or artifacts and exits nonzero on total failure', (t) => {
  const result = runPull(t, 'pull-bing', {
    env: { BING_WEBMASTER_API_KEY: key },
    respond: (url) => {
      if (url.pathname.endsWith('GetQueryStats')) throw new Error(String(url));
      if (url.pathname.endsWith('GetPageStats')) return Response.json({ d: [String(url)] });
      if (url.pathname.endsWith('GetLinkCounts')) return Response.json({ error: 'invalid' });
      return new Response(url.searchParams.get('apikey'), { status: 429 });
    },
  });
  assert.equal(result.status, 1);
  const report = result.report('bing-webmaster');
  assert.equal(report.status, 'failed');
  assert.equal(report.warnings.length, 4);
  assert.match(report.warnings.join(' '), /HTTP 429/);
  assert.equal(JSON.parse(result.stdout).ok, false);
  assert.doesNotMatch(result.stdout + result.stderr + JSON.stringify(report), /privateTestKey|apikey=|ssl\.bing\.com/i);
});

test('Bing preserves valid data on partial failure, including nested link counts', (t) => {
  const result = runPull(t, 'pull-bing', {
    env: { BING_WEBMASTER_API_KEY: key },
    respond: (url) => {
      if (url.pathname.endsWith('GetQueryStats')) return new Response('bad gateway', { status: 502 });
      return Response.json({ d: url.pathname.endsWith('GetLinkCounts') ? { Links: [{}] } : [] });
    },
  });
  assert.equal(result.status, 0, result.stderr);
  const report = result.report('bing-webmaster');
  assert.equal(report.status, 'partial');
  assert.equal(report.queryStats, null);
  assert.deepEqual(report.pageStats, []);
  assert.equal(JSON.parse(result.stdout).linkRows, 1);
});

test('unconfigured Bing is skipped without sending requests', (t) => {
  const result = runPull(t, 'pull-bing', { respond: () => { throw new Error('Unexpected request'); } });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.report('bing-webmaster').status, 'skipped');
  assert.deepEqual(result.requests, []);
});

const ahrefsEnv = {
  SEO_ENABLE_AHREFS: 'true', AHREFS_API_TOKEN: 'mock-token',
  AHREFS_SITE_AUDIT_PROJECT_ID: '42', AHREFS_RANK_TRACKER_PROJECT_ID: '43',
};

for (const reason of ['ahrefs_api_units_exhausted', 'ahrefs_access_denied']) {
  test(`Ahrefs preflight reports ${reason} and skips paid project probes`, (t) => {
    const result = runPull(t, 'verify-setup', {
      env: ahrefsEnv,
      respond: reason === 'ahrefs_access_denied'
        ? () => new Response('expired', { status: 401 })
        : () => Response.json({ limits_and_usage: { units_limit_workspace: 100, units_usage_workspace: 100 } }),
    });
    assert.equal(result.status, 0, result.stderr);
    const report = result.report('setup-verification');
    assert.equal(report.liveProbes.ahrefsApi.blockedReason, reason);
    assert.deepEqual(report.summary.blockedEndpoints, ['ahrefs.api']);
    assert.equal(report.summary.workflowGates.canRunAhrefs, false);
    assert.deepEqual(result.requests, ['/v3/subscription-info/limits-and-usage']);
  });
}

test('Ahrefs overview makes one request and manual full audits cap issue sampling', (t) => {
  const respond = (url) => {
    if (url.pathname.endsWith('/issues')) {
      return Response.json({ issues: Array.from({ length: 25 }, (_, i) => ({ issue_id: String(i), crawled: i + 1 })) });
    }
    return Response.json({ healthscores: [{ project_id: 42 }], pages: [] });
  };
  const overview = runPull(t, 'pull-ahrefs-site-audit', { env: ahrefsEnv, respond });
  assert.equal(overview.status, 0, overview.stderr);
  assert.deepEqual(overview.requests, ['/v3/site-audit/projects']);
  const full = runPull(t, 'pull-ahrefs-site-audit', { env: ahrefsEnv, respond, args: ['--mode=full'] });
  assert.equal(full.status, 0, full.stderr);
  const report = full.report('ahrefs-site-audit');
  assert.equal(report.issueDetails.length, 5);
  assert.equal(report.issueDetails[0].crawled, 25);
  assert.equal(full.requests.length, 8);
  assert.ok(report.unitCostEstimate.issueDetails > 0);
});

test('live IndexNow sends one deduplicated batch and surfaces submission failure', (t) => {
  const result = runPull(t, 'submit-indexnow', {
    env: { INDEXNOW_KEY: 'mock' }, args: ['--from-sitemap'],
    respond: (url, options) => {
      if (url.pathname === '/sitemap-index.xml') return new Response('<loc>https://aipromptindex.io/sitemap-0.xml</loc>');
      if (url.pathname === '/sitemap-0.xml') return new Response('<loc>https://aipromptindex.io/</loc>'.repeat(2));
      if (url.hostname !== 'api.indexnow.org' || JSON.parse(options.body).urlList.length !== 1) throw new Error('Unexpected batch');
      return new Response('Too many requests', { status: 429 });
    },
  });
  assert.equal(result.status, 1);
  assert.equal(result.report('indexnow-submission').status, 'failed');
  assert.deepEqual(result.requests, ['/sitemap-index.xml', '/sitemap-0.xml', '/indexnow']);
});

test('Brand Radar requests citation counts and surfaces unavailable reports', (t) => {
  const result = runPull(t, 'pull-brand-radar', {
    env: { AHREFS_API_TOKEN: key },
    respond: (url) => {
      if (!url.pathname.endsWith('/cited-pages')) return Response.json({ metrics: [] });
      if (url.searchParams.get('select') !== 'url,cited_responses,responses,volume' ||
          url.searchParams.get('prompts') !== 'custom' ||
          url.searchParams.get('data_source') === 'gemini') return new Response('invalid', { status: 400 });
      return Response.json({ pages: [] });
    },
  });
  assert.equal(result.status, 0, result.stderr);
  const report = result.report('brand-radar');
  assert.deepEqual(report.citedPages.chatgpt, { pages: [] });
  assert.deepEqual(report.citedPages.google_ai_mode, { pages: [] });
  assert.ok(report.warnings.includes('gemini: cited pages unavailable'));
  assert.equal(report.citedPages.gemini, undefined);
});

test('visibility counts only confirmed site citations and separates empty from missing samples', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-analysis-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const dir = path.join(cwd, 'output/seo/fixture');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'brand-radar.json'), JSON.stringify({
    activeSources: ['chatgpt', 'gemini', 'perplexity'],
    impressions: { gemini: { metrics: [{ total: 0 }] } },
    aiResponses: { gemini: { ai_responses: [] } },
    citedPages: {
      chatgpt: { pages: [
        { url: 'https://aipromptindex.io/best/?ref=test', cited_responses: 2, responses: 15 },
        { url: 'https://aipromptindex.io.evil.test/best/', cited_responses: 5 },
        { url: 'https://aipromptindex.io/', responses: 12, cited_responses: 0 },
        { url: 'invalid', cited_responses: 3 },
        { url: 'aipromptindex.io.evil.test/', cited_responses: 10 },
        { url: 'aipromptindex.io@evil.test/', cited_responses: 10 },
        { url: 'aipromptindex.io/test/', cited_responses: 1 },
      ] },
      gemini: { pages: [] },
    },
  }));
  const entry = new URL('../analyze-ai-visibility.mjs', import.meta.url);
  const result = spawnSync(process.execPath, [entry.pathname, '--date=fixture'], { cwd, env: {}, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'ai-visibility-analysis.json')));
  assert.deepEqual(report.citedPages.map(p => p.totalResponses), [2, 1]);
  assert.equal(report.summary.totalPlatformsMeasured, 0);
  assert.deepEqual(report.summary.citationCoverage.map(c => c.status), ['sampled', 'no-sample', 'unavailable']);
});

test('Brand Radar separates empty tracking and disabled platforms from a measured zero', (t) => {
  const result = runPull(t, 'pull-brand-radar', {
    env: { AHREFS_API_TOKEN: key, BRAND_RADAR_REPORT_ID: 'example' },
    respond: (url) => {
      if (url.pathname.endsWith('/brand-radar-prompts')) return Response.json({ prompts: [] });
      if (url.pathname.endsWith('/brand-radar-reports')) return Response.json({ reports: [
        { report_id: 'example', prompts_frequency: [
          { data_source: 'chatgpt', frequency: 'weekly' },
          { data_source: 'copilot', frequency: 'off' },
        ] },
      ] });
      return Response.json({ metrics: [], pages: [] });
    },
  });
  assert.equal(result.status, 0, result.stderr);
  const report = result.report('brand-radar');
  assert.equal(report.tracking.promptCount, 0);
  assert.equal(report.addonStatus.copilot, 'tracking_off');
  assert.equal(report.impressions.copilot, undefined);
  assert.ok(report.activeSources.includes('chatgpt'));
  assert.ok(report.warnings.some(w => w.includes('No custom prompts configured')));
});

test('Site Explorer reads named v3 tables and does not mistake a provider error for zero rows', t => {
  const core = runPull(t, 'pull-ahrefs', {
    env: ahrefsEnv,
    respond: (url) => {
      return Response.json({
        'domain-rating': { domain_rating: { domain_rating: 10 } },
        'backlinks-stats': { metrics: { live: 10 } },
        'organic-keywords': { keywords: [{ keyword: 'ai prompts', best_position: 5 }] },
        'top-pages': { pages: [{ url: 'https://example.org/' }] },
        refdomains: { refdomains: [{ domain: 'publisher.test' }] },
        'organic-competitors': { competitors: [{ competitor_domain: 'other.test' }] },
      }[url.pathname.split('/').pop()]);
    },
  });
  assert.equal(core.status, 0, core.stderr);
  assert.equal(core.report('ahrefs-keywords').rows[0].best_position, 5);
  assert.equal(core.report('ahrefs-top-pages').rows[0].url, 'https://example.org/');
  assert.equal(core.report('ahrefs-overview').referringDomains[0].refdomain, 'publisher.test');
  assert.equal(core.report('ahrefs-competitors').rows[0].domain, 'other.test');
  const invalid = runPull(t, 'pull-ahrefs', {
    env: ahrefsEnv, respond: () => Response.json({ error: 'private-error', rows: [] }),
  });
  assert.notEqual(invalid.status, 0);
  assert.doesNotMatch(invalid.stderr, /private-error/);
});

test('deep backlink tables use the current endpoints and allow genuine empty responses', t => {
  const deep = runPull(t, 'pull-ahrefs-backlinks-deep', {
    env: ahrefsEnv,
    respond: (url) => {
      return Response.json({
        anchors: { anchors: [] },
        'broken-backlinks': { backlinks: [{ url_from: 'source' }] },
        'pages-by-backlinks': { pages: [{ url_to: 'external' }] },
        'pages-by-internal-links': { pages: [{ url_to: 'internal' }] },
      }[url.pathname.split('/').pop()]);
    },
  });
  assert.equal(deep.status, 0);
  const report = deep.report('ahrefs-backlinks-deep');
  assert.deepEqual(report.warnings, []);
  assert.deepEqual(report.anchors, []);
  assert.equal(report.brokenBacklinks[0].urlFrom, 'source');
  assert.equal(report.bestByExternalLinks[0].url, 'external');
  assert.equal(report.bestByInternalLinks[0].url, 'internal');
});

test('OpenSEO weekly CLI sends real seed objects, reads nested domains and writes usable competitor rankings', t => {
  const weekly = runPull(t, 'pull-openseo-weekly', {
    env: { OPENSEO_API_KEY: 'oseo_fixture', OPENSEO_PROJECT_ID: 'fixture',
      OPENSEO_ENABLE_RESEARCH: 'true',
      OPENSEO_CREDIT_GUARD: JSON.stringify({ reserve: 500, balance: 5000, expires: new Date(Date.now() + 3600000) }),
      SEO_SEED_KEYWORDS_PATH: path.resolve(import.meta.dirname, '../../config/seed-keywords.json') },
    respond: (_url, options) => {
      const { method, params } = JSON.parse(options.body);
      if (method === 'tools/list') return Response.json({ result: { tools: [
        { name: 'get_backlinks_overview', inputSchema: { properties: { target: {}, projectId: {} } } },
      ] } });
      const { name, arguments: args } = params;
      const ok = structuredContent => Response.json({ result: { structuredContent } });
      if (name === 'whoami') return ok({ mode: 'hosted', creditsRemaining: 4500 });
      if (name === 'get_backlinks_overview') return ok({ referringDomains: { rows: [{ domain: 'ref.test' }] } });
      if (name === 'research_keywords' && args.resultLimit === 150 && args.seeds.length <= 5) {
        return ok({ results: args.seeds.map(({ seed, locationCode }) => ({
          seed, ok: locationCode === 2840, rows: [{ keyword: 'Common Idea', searchVolume: 100 }],
        })) });
      }
      if (name === 'find_serp_competitors' && args.keywords.length === 8 && args.excludeDomains[0] === 'aipromptindex.io') {
        return ok({ competitors: [{ domain: 'aipromptindex.io' }, { domain: 'other.test' }, { domain: 'www.other.test' }] });
      }
      if (name === 'get_ranked_keywords' && args.target === 'other.test') {
        return ok({ keywords: [{ keyword_data: { keyword: 'ai prompts', keyword_info: { search_volume: 80 } },
          ranked_serp_element: { serp_item: { rank_group: 2 } } }] });
      }
      return Response.json({ result: { isError: true, content: [{ type: 'text', text: 'private' }] } });
    },
  });
  assert.equal(weekly.status, 0, weekly.stderr);
  assert.deepEqual(weekly.tools, [
    'tools/list', 'whoami', 'get_backlinks_overview',
    'whoami', 'research_keywords', 'whoami', 'research_keywords',
    'whoami', 'find_serp_competitors', 'whoami', 'get_ranked_keywords',
  ]);
  assert.equal(weekly.requests.length, weekly.tools.length);
  const ideas = weekly.report('openseo-keyword-ideas');
  assert.deepEqual(ideas.warnings, []);
  assert.equal(ideas.rows.length, 1);
  assert.equal(ideas.rows[0].seeds.length, 8);
  assert.equal(weekly.report('openseo-backlinks').referringDomains.length, 1);
  assert.equal(weekly.report('openseo-competitors').rows.length, 1);
  const keyword = weekly.report('openseo-competitor-keywords').rows[0];
  assert.equal(keyword.domain, 'other.test');
  assert.equal(keyword.volume, 80);
  assert.equal(keyword.best_position, 2);
});

test('disabled OpenSEO research sends no keyword or competitor requests', t => {
  const weekly = runPull(t, 'pull-openseo-weekly', {
    env: { OPENSEO_API_KEY: 'oseo_fixture', OPENSEO_PROJECT_ID: 'p', OPENSEO_ENABLE_RESEARCH: 'false' },
    respond: () => Response.json({ result: { tools: [] } }),
  });
  assert.equal(weekly.status, 0, weekly.stderr);
  assert.equal(weekly.requests.length, 1);
  assert.ok(weekly.report('openseo-competitor-keywords').warnings.includes('Metered keyword research disabled'));
});

test('Actions blocks baseline spending with no guard and refuses direct billing fallback', t => {
  for (const credentials of [{ OPENSEO_API_KEY: 'oseo_fixture' }, { DATAFORSEO_API_KEY: 'fixture:password' }]) {
    const run = runPull(t, 'pull-openseo', {
      env: { ...credentials, GITHUB_ACTIONS: 'true', OPENSEO_PROJECT_ID: 'p' },
      respond: () => { throw Error('Unexpected network request'); },
    });
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(run.requests, []);
    assert.match(run.report('openseo-overview').warnings.join(), /budget check blocked|fallback disabled/);
  }
});

test('Brand Radar attributes a named competitor to itself and keeps real zeroes', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'radar-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const out = path.join(dir, 'output/seo/fixture');
  fs.mkdirSync(out, { recursive: true });
  const data = { gemini: { metrics: [
    { brand: 'PromptBase', total: 1, only_target_brand: 1 },
    { brand: 'AI Prompt Index', total: 0, only_target_brand: 0 },
  ] } };
  fs.writeFileSync(path.join(out, 'brand-radar.json'), JSON.stringify({
    impressions: data, mentions: data, activeSources: ['gemini'],
  }));
  const result = spawnSync(process.execPath, [new URL('../analyze-ai-visibility.mjs', import.meta.url).pathname, '--date=fixture'], { cwd: dir, env: {} });
  assert.equal(result.status, 0);
  const report = JSON.parse(fs.readFileSync(path.join(out, 'ai-visibility-analysis.json')));
  assert.equal(report.summary.totalBrandMentions, 0);
  assert.equal(report.summary.totalBrandImpressions, 0);
  assert.equal(report.summary.totalPlatformsMeasured, 1);
  assert.equal(report.platformMentions[0].totalMentions, 1);
});
