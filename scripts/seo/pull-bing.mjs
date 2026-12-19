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
  return payload?.d ?? payload;
}

async function main() {
  const generatedAt = new Date().toISOString();
  const warnings = [];

  if (!apiKey) {
    const report = {
      source: 'bing-webmaster-api',
      siteUrl,
      generatedAt,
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
      warnings.push(`${method} failed: ${error instanceof Error ? error.message : String(error)}`);
      data[key] = null;
    }
  }

  const report = {
    source: 'bing-webmaster-api',
    siteUrl,
    generatedAt,
    skipped: false,
    warnings,
    ...data,
  };

  writeJson(path.join(outputDir, 'bing-webmaster.json'), report);
  console.log(JSON.stringify({
    ok: true,
    outputDir,
    siteUrl,
    queryRows: Array.isArray(data.queryStats) ? data.queryStats.length : 0,
    pageRows: Array.isArray(data.pageStats) ? data.pageStats.length : 0,
    trafficRows: Array.isArray(data.rankAndTrafficStats) ? data.rankAndTrafficStats.length : 0,
    linkRows: Array.isArray(data.linkCounts) ? data.linkCounts.length : 0,
    warnings,
  }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
