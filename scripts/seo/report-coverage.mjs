// Diagnostics stay inside the encrypted archive. Only constant messages reach Actions.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getSeoOutputDir, writeJson } from './_shared.mjs';

const present = value => Array.isArray(value) && value.length > 0;
const bothWindows = fn => report => ['last28', 'previous28'].every(k => fn(report.ranges?.[k]));
const complete = block => Array.isArray(block?.rows) && !block.truncated &&
  !block.subjectToThresholding && !block.dataLossFromOtherRow && !block.sampled;
const base = {
  'openseo-overview': r => !!r.source,
  'openseo-keywords': r => present(r.rows),
  'openseo-top-pages': r => present(r.rows),
};
const ahrefs = {
  'ahrefs-overview': r => Number.isFinite(r.backlinksStats?.metrics?.live) &&
    Number.isFinite(r.domainRating?.domain_rating?.domain_rating) &&
    Array.isArray(r.referringDomains) && (!r.backlinksStats.metrics.live_refdomains || present(r.referringDomains)),
  'ahrefs-keywords': r => present(r.rows),
  'ahrefs-top-pages': r => present(r.rows),
  // Some domains have no overlapping ranks even when a request succeeded.
  'ahrefs-competitors': r => Array.isArray(r.rows),
  'brand-radar': r => ['chatgpt', 'gemini', 'perplexity'].every(k => r.activeSources?.includes(k)),
};
const daily = {
  ...base, ...ahrefs,
  ...Object.fromEntries(['pages', 'queries', 'countries', 'query-countries', 'page-queries']
    .map(name => ['gsc-' + name, bothWindows(v => present(v?.rows) && !v.atRowLimit)])),
  'ga4-landing-pages': bothWindows(v => present(v?.landingPages)),
  'ga4-locale-demand': bothWindows(v => !!v?.allTraffic && !!v.organicSearch),
  'ga4-conversions': bothWindows(v => present(v?.events?.rows) &&
    ['events', 'actions', 'pages', 'visits', 'growth'].every(k => complete(v[k]))),
  'ga4-referrals': bothWindows(complete),
  'ga4-retention': r => [7, 28].every(days => !!r.ranges?.[days]?.events?.page_view),
  'bing-webmaster': r => present(r.queryStats) && present(r.pageStats) && present(r.rankAndTrafficStats),
  'ai-visibility-analysis': r => r.summary?.citationCoverage?.filter(c => c.status === 'sampled').length === 3,
  'content-briefs': r => present(r.briefs),
  'rank-tracker-suggestions': r => present(r.suggestions),
};
const weekly = {
  ...base, ...ahrefs,
  'ahrefs-site-audit': r => r.overview?.total > 0,
  'ahrefs-rank-tracker': r => present(r.keywordPositions),
  'ahrefs-backlinks-deep': r => present(r.anchors) && Array.isArray(r.brokenBacklinks) &&
    present(r.bestByExternalLinks) && present(r.bestByInternalLinks),
  'openseo-backlinks': r => !!r.summary && (r.source !== 'openseo-mcp' || present(r.referringDomains)),
  'openseo-keyword-ideas': r => present(r.rows) &&
    new Set(r.rows.map(row => row.keyword.trim().toLowerCase())).size === r.rows.length,
  'openseo-competitors': r => present(r.rows),
  'openseo-competitor-keywords': r => present(r.rows) && r.rows.some(row => row.best_position > 0 && row.volume > 0),
  'keyword-gaps': r => r.summary?.ownKeywordsCount > 0 && r.summary.totalCompetitorKeywords > 0 &&
    Array.isArray(r.gaps) && r.summary.gapsFound === r.gaps.length,
};

export function coverage(dir, cadence, date) {
  const checks = { daily, weekly, monthly: base }[cadence];
  if (!checks) throw new Error('Unknown report cadence');
  const findings = [];
  for (const [name, validate] of Object.entries(checks)) {
    try {
      const report = JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8'));
      if (report.generatedAt?.slice(0, 10) !== date) findings.push({ name, reason: 'date' });
      if (report.skipped || (report.status && report.status !== 'ok') || !validate(report)) {
        findings.push({ name, reason: 'coverage' });
      }
      // Daily runners have no access to the previous day's private Brand Radar report.
      const warnings = (report.warnings || []).filter(w => !(name === 'ai-visibility-analysis' &&
        String(w).startsWith('No previous day data found')));
      if (warnings.length) findings.push({ name, reason: 'provider warning' });
    } catch {
      findings.push({ name, reason: 'missing or invalid report' });
    }
  }
  return { cadence, date, status: findings.length ? 'partial' : 'ok', findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = getSeoOutputDir();
  const report = coverage(dir, process.argv[2], path.basename(dir));
  writeJson(path.join(dir, 'report-coverage.json'), report);
  if (report.findings.length) {
    console.log('::warning::Incomplete SEO coverage. Review report-coverage.json inside the encrypted archive.');
  }
}
