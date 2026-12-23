import fs from 'node:fs';
import path from 'node:path';

import {
  getSeoOutputDir,
  normalizeText,
  numberValue,
  optionalEnv,
  readJson,
  uniqueBy,
  writeJson,
} from './_shared.mjs';

const outputDir = getSeoOutputDir();
const target = optionalEnv('OPENSEO_TARGET', optionalEnv('AHREFS_TARGET', 'aipromptindex.io'));

function rows(name) {
  const file = path.join(outputDir, name + '.json');
  if (!fs.existsSync(file)) return [];
  const report = readJson(file);
  if (report.target && report.target !== target) return [];
  return Array.isArray(report.rows) ? report.rows : [];
}

// Generic AI queries on marketplaces often describe unrelated products or entertainment.
function isPromptRelated(keyword) {
  const term = normalizeText(keyword);
  return /\b(?:prompts?|prompting)\b/.test(term) &&
    !/\b(?:porn|nsfw|xxx|nude|naked|erotic|sex|hentai)\b/.test(term) &&
    !/^(?:prompt (?:hero|base|vine)|prompts ai|prompt icon)$/.test(term);
}

function estimateCtrFromPosition(position) {
  if (position <= 1) return 0.30;
  if (position <= 2) return 0.18;
  if (position <= 3) return 0.12;
  if (position <= 5) return 0.08;
  if (position <= 10) return 0.04;
  if (position <= 20) return 0.02;
  return 0.005;
}

async function main() {
  const generatedAt = new Date().toISOString();
  const warnings = [];

  // Use matched rankings by default. A manual comparison may explicitly supply another baseline.
  const openRows = rows('openseo-competitor-keywords');
  const provider = openRows.length ? 'openseo' : 'ahrefs';
  const baseline = optionalEnv('SEO_GAP_BASELINE', provider);
  if (!['ahrefs', 'openseo'].includes(baseline)) throw new Error('Unknown gap baseline');
  const ownKeywords = new Set(rows(baseline + '-keywords')
    .map(row => normalizeText(row.keyword)).filter(Boolean));
  const domains = new Set(rows(provider + '-competitors')
    .map(row => row.domain).filter(domain => domain && domain !== target && !domain.endsWith('.' + target)));
  const cachedRows = uniqueBy((openRows.length ? openRows : rows('ahrefs-competitor-keywords'))
    .filter(row => domains.has(row.domain) && normalizeText(row.keyword) && numberValue(row.best_position) > 0)
    .sort((a, b) => a.best_position - b.best_position),
    row => row.domain + ' ' + normalizeText(row.keyword));
  const competitorsAnalyzed = [...new Set(cachedRows.map(row => row.domain))];
  if (!ownKeywords.size) warnings.push('Own keyword sample unavailable');
  if (!cachedRows.length) warnings.push('Competitor keyword sample unavailable');
  if (warnings.length) {
    writeJson(path.join(outputDir, 'keyword-gaps.json'), {
      source: 'keyword-gap-analysis', generatedAt, target, status: 'unavailable',
      warnings, summary: null, gaps: [],
    });
    return;
  }
  if (baseline !== provider) warnings.push('Cross-provider sample, verify rankings before acting');
  if (competitorsAnalyzed.length < domains.size) warnings.push('Partial competitor coverage');
  const competitorKeywords = new Map();

  for (const row of cachedRows) {
    const key = normalizeText(row.keyword);
    if (!key) continue;
    const domain = row.domain || '';
    const position = numberValue(row.best_position);
    const volume = numberValue(row.volume);
    const traffic = numberValue(row.sum_traffic);
    const existing = competitorKeywords.get(key);
    if (!existing) {
      competitorKeywords.set(key, {
        keyword: row.keyword,
        volume,
        competitorDomains: domain ? [domain] : [],
        bestCompetitorPosition: position,
        bestCompetitorDomain: domain,
        totalCompetitorTraffic: traffic,
      });
      continue;
    }
    if (domain && !existing.competitorDomains.includes(domain)) {
      existing.competitorDomains.push(domain);
    }
    existing.totalCompetitorTraffic += traffic;
    if (position < existing.bestCompetitorPosition) {
      existing.bestCompetitorPosition = position;
      existing.bestCompetitorDomain = domain;
    }
    if (volume > existing.volume) {
      existing.volume = volume;
    }
  }

  // Find gaps: competitor keywords absent from the own-site sample
  const gaps = [];
  for (const [key, data] of competitorKeywords) {
    // Skip keywords seen in our own sample
    if (ownKeywords.has(key)) continue;

    // Filter to prompt-related keywords with volume >= 50
    if (!isPromptRelated(data.keyword)) continue;
    if (data.volume < 50) continue;

    // Estimate traffic potential based on competitor position
    const estimatedCtr = estimateCtrFromPosition(data.bestCompetitorPosition);
    const trafficPotential = Math.round(data.volume * estimatedCtr);

    gaps.push({
      keyword: data.keyword,
      volume: data.volume,
      bestCompetitorPosition: data.bestCompetitorPosition,
      bestCompetitorDomain: data.bestCompetitorDomain,
      competitorCount: data.competitorDomains.length,
      competitorDomains: data.competitorDomains,
      totalCompetitorTraffic: data.totalCompetitorTraffic,
      trafficPotential,
    });
  }

  // Rank by traffic potential
  gaps.sort((a, b) => b.trafficPotential - a.trafficPotential);

  // Deduplicate by normalized keyword text
  const uniqueGaps = uniqueBy(gaps, (g) => normalizeText(g.keyword));

  const output = {
    source: 'keyword-gap-analysis',
    generatedAt,
    target,
    provider, baseline, competitorsAnalyzed,
    status: warnings.length ? 'partial' : 'ok',
    scope: 'Potential gaps absent from the sampled rankings. Traffic estimates use a position-based CTR model.',
    warnings,
    summary: {
      totalCompetitorKeywords: competitorKeywords.size,
      ownKeywordsCount: ownKeywords.size,
      gapsFound: uniqueGaps.length,
      topGapVolume: uniqueGaps.length > 0 ? uniqueGaps[0].volume : 0,
      totalTrafficPotential: uniqueGaps.reduce((sum, g) => sum + g.trafficPotential, 0),
    },
    gaps: uniqueGaps,
  };

  writeJson(path.join(outputDir, 'keyword-gaps.json'), output);

  console.log(JSON.stringify({
    ok: true,
    outputDir,
    ...output.summary,
    competitorsAnalyzed: output.competitorsAnalyzed,
    warnings,
  }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
