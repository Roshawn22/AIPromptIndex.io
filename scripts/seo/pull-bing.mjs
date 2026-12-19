import { summarizeQueryQuality } from './bing-quality.mjs';
import path from 'node:path';

import {
  defaultSiteUrl,
  fetchJson,
  getSeoOutputDir,
  optionalEnv,
  parseCliArgs,
  writeJson,
} from './_shared.mjs';

const args = parseCliArgs();
const outputDir = getSeoOutputDir(args);
const siteUrl = (args.site || process.env.PUBLIC_SITE_URL || defaultSiteUrl).replace(/\/$/, '') + '/';
const apiKey = optionalEnv('BING_WEBMASTER_API_KEY');

async function callBingEndpoint(method) {
  const url = new URL(`https://ssl.bing.com/webmaster/api.svc/json/${method}`);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('siteUrl', siteUrl);
  const payload = await fetchJson(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  const rows = payload?.d ?? payload;
  if (!Array.isArray(rows) && !(method === 'GetLinkCounts' && Array.isArray(rows?.Links))) {
    throw new Error('Unexpected Bing response');
  }
  return rows;
}

async function main() {
  const generatedAt = new Date().toISOString();
  const warnings = [];

  if (!apiKey) {
    const report = {
      source: 'bing-webmaster-api',
      siteUrl,
      generatedAt,
      status: 'skipped',
      skipped: true,
      warnings: ['BING_WEBMASTER_API_KEY is not set. Add it from Bing Webmaster Tools → Settings → API Access.'],
    };
    writeJson(path.join(outputDir, 'bing-webmaster.json'), report);
    console.log(JSON.stringify({ ok: true, skipped: true, outputDir, warning: report.warnings[0] }, null, 2));
    return;
  }

  const methods = [
    ['queryStats', 'GetQueryStats'],
    ['pageStats', 'GetPageStats'],
    ['rankAndTrafficStats', 'GetRankAndTrafficStats'],
    ['linkCounts', 'GetLinkCounts'],
  ];

  const data = {};
  for (const [key, method] of methods) {
    try {
      data[key] = await callBingEndpoint(method);
    } catch (error) {
      // Never persist provider text or URLs, even for network and parsing errors.
      const status = Number.isInteger(error?.status) ? ` (HTTP ${error.status})` : '';
      warnings.push(`${method} failed${status}`);
      data[key] = null;
    }
  }

  const status = warnings.length === methods.length ? 'failed' : warnings.length ? 'partial' : 'ok';
  const report = {
    status,
    source: 'bing-webmaster-api',
    siteUrl,
    generatedAt,
    skipped: false,
    warnings,
    ...data,
    queryQuality: summarizeQueryQuality(data.queryStats),
  };

  writeJson(path.join(outputDir, 'bing-webmaster.json'), report);
  console.log(JSON.stringify({
    ok: status === 'ok',
    status,
    outputDir,
    siteUrl,
    queryRows: Array.isArray(data.queryStats) ? data.queryStats.length : 0,
    pageRows: Array.isArray(data.pageStats) ? data.pageStats.length : 0,
    trafficRows: Array.isArray(data.rankAndTrafficStats) ? data.rankAndTrafficStats.length : 0,
    linkRows: data.linkCounts?.Links?.length ?? data.linkCounts?.length ?? 0,
    warnings,
  }, null, 2));
  if (status === 'failed') process.exitCode = 1;
  if (status === 'partial' && process.env.GITHUB_ACTIONS) {
    console.warn(`::warning::Bing Webmaster returned partial results. ${warnings.join(', ')}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
