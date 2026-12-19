import path from 'node:path';

import {
  fetchAhrefsJson,
  getArtifactEnvelope,
  getSeoOutputDir,
  optionalEnv,
  parseCliArgs,
  toIsoDate,
  writeJson,
} from './_shared.mjs';

const args = parseCliArgs();
const outputDir = getSeoOutputDir(args);
const brand = optionalEnv('BRAND_RADAR_BRAND', 'AI Prompt Index');
const market = optionalEnv('BRAND_RADAR_MARKET', 'AI prompts and prompt engineering');
const competitors = optionalEnv('BRAND_RADAR_COMPETITORS', 'PromptBase,FlowGPT,AIPRM,PromptHero');
const reportId = optionalEnv('BRAND_RADAR_REPORT_ID', '019d5474-1c0f-7ee5-a4d9-a39c3cd90e38');

// AI platforms to query — Google models must be queried separately from non-Google
const NON_GOOGLE_SOURCES = ['chatgpt', 'perplexity', 'gemini', 'copilot'];
const GOOGLE_SOURCES = ['google_ai_overviews', 'google_ai_mode'];
const historyDateTo = toIsoDate(new Date());
const historyDateFrom = toIsoDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));

async function fetchBrandRadar(endpoint, params = {}) {
  return fetchAhrefsJson(`brand-radar/${endpoint}`, {
    ...params,
    output: 'json',
  });
}

async function pullImpressions(dataSource) {
  return fetchBrandRadar('impressions-overview', {
    brand,
    competitors,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    select: 'brand,total,only_target_brand,only_competitors_brands,target_and_competitors_brands,no_tracked_brands',
  });
}

async function pullMentions(dataSource) {
  return fetchBrandRadar('mentions-overview', {
    brand,
    competitors,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    select: 'brand,total,only_target_brand,only_competitors_brands,target_and_competitors_brands',
  });
}

async function pullShareOfVoice(dataSource) {
  return fetchBrandRadar('sov-overview', {
    brand,
    competitors,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    select: 'brand,share_of_voice',
  });
}

async function pullAiResponses(dataSource) {
  return fetchBrandRadar('ai-responses', {
    brand,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    select: 'question,volume,data_source,country',
    limit: 25,
    order_by: 'volume',
  });
}

async function pullCitedPages(dataSource) {
  return fetchBrandRadar('cited-pages', {
    brand,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    select: 'url,cited_responses,responses,volume',
    limit: 25,
  });
}

async function pullImpressionsHistory(dataSource) {
  return fetchBrandRadar('impressions-history', {
    brand,
    competitors,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    date_from: historyDateFrom,
    date_to: historyDateTo,
    select: 'date,total,only_target_brand',
  });
}

async function pullMentionsHistory(dataSource) {
  return fetchBrandRadar('mentions-history', {
    brand,
    competitors,
    market,
    prompts: 'custom',
    report_id: reportId,
    data_source: dataSource,
    date_from: historyDateFrom,
    date_to: historyDateTo,
    select: 'date,total,only_target_brand',
  });
}

async function safePull(label, fn) {
  try {
    return { label, ok: true, data: await fn() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('Missing addon')) {
      return { label, ok: false, addonMissing: true, message };
    }
    return { label, ok: false, addonMissing: false, message };
  }
}

async function main() {
  const generatedAt = new Date().toISOString();
  const warnings = [];
  const addonStatus = {};

  // API access alone does not establish whether a report is collecting any answers.
  const [configuration, tracked] = await Promise.all([
    safePull('reports', () => fetchAhrefsJson('management/brand-radar-reports', { output: 'json' })),
    safePull('prompts', () => fetchAhrefsJson('management/brand-radar-prompts', { report_id: reportId, output: 'json' })),
  ]);
  const report = configuration.data?.reports?.find(r => r.report_id === reportId);
  const frequency = Object.fromEntries((report?.prompts_frequency || []).map(r => [r.data_source, r.frequency]));
  const promptCount = Array.isArray(tracked.data?.prompts) ? tracked.data.prompts.length : null;
  if (promptCount === null) warnings.push('Custom prompt inventory unavailable');
  if (promptCount === 0) warnings.push('No custom prompts configured. Citation coverage is unknown.');
  if (!report) warnings.push('Custom prompt schedule unavailable');
  if (report && !Object.values(frequency).some(value => value && value !== 'off')) {
    warnings.push('No active custom prompt schedule found');
  }
  const shouldPull = source => {
    if (frequency[source] === 'off') {
      addonStatus[source] = 'tracking_off';
      return false;
    }
    return true;
  };

  const impressions = {};
  const mentions = {};
  const sov = {};
  const aiResponses = {};
  const citedPages = {};
  const impressionsHistory = {};
  const mentionsHistory = {};

  for (const source of NON_GOOGLE_SOURCES.filter(shouldPull)) {
    const result = await safePull(`impressions-${source}`, () => pullImpressions(source));
    if (result.ok) {
      addonStatus[source] = 'active';
      impressions[source] = result.data;

      const [mentionsResult, sovResult, responsesResult, citedResult] = await Promise.all([
        safePull(`mentions-${source}`, () => pullMentions(source)),
        safePull(`sov-${source}`, () => pullShareOfVoice(source)),
        safePull(`responses-${source}`, () => pullAiResponses(source)),
        safePull(`cited-${source}`, () => pullCitedPages(source)),
      ]);

      if (mentionsResult.ok) mentions[source] = mentionsResult.data;
      if (sovResult.ok) sov[source] = sovResult.data;
      if (responsesResult.ok) aiResponses[source] = responsesResult.data;
      if (citedResult.ok && Array.isArray(citedResult.data?.pages)) {
        citedPages[source] = citedResult.data;
      } else {
        warnings.push(`${source}: cited pages unavailable`);
      }
      if (!responsesResult.ok) warnings.push(`${source}: AI responses unavailable`);

      const [impressionsHistoryResult, mentionsHistoryResult] = await Promise.all([
        safePull(`impressions-history-${source}`, () => pullImpressionsHistory(source)),
        safePull(`mentions-history-${source}`, () => pullMentionsHistory(source)),
      ]);

      if (impressionsHistoryResult.ok) impressionsHistory[source] = impressionsHistoryResult.data;
      if (mentionsHistoryResult.ok) mentionsHistory[source] = mentionsHistoryResult.data;
    } else if (result.addonMissing) {
      addonStatus[source] = 'addon_not_enabled';
    } else {
      addonStatus[source] = 'error';
      warnings.push(`${source}: ${result.message}`);
    }
  }

  for (const source of GOOGLE_SOURCES.filter(shouldPull)) {
    const result = await safePull(`impressions-${source}`, () => pullImpressions(source));
    if (result.ok) {
      addonStatus[source] = 'active';
      impressions[source] = result.data;

      const [mentionsResult, sovResult, responsesResult, citedResult] = await Promise.all([
        safePull(`mentions-${source}`, () => pullMentions(source)),
        safePull(`sov-${source}`, () => pullShareOfVoice(source)),
        safePull(`responses-${source}`, () => pullAiResponses(source)),
        safePull(`cited-${source}`, () => pullCitedPages(source)),
      ]);

      if (mentionsResult.ok) mentions[source] = mentionsResult.data;
      if (sovResult.ok) sov[source] = sovResult.data;
      if (responsesResult.ok) aiResponses[source] = responsesResult.data;
      if (citedResult.ok && Array.isArray(citedResult.data?.pages)) {
        citedPages[source] = citedResult.data;
      } else {
        warnings.push(`${source}: cited pages unavailable`);
      }
      if (!responsesResult.ok) warnings.push(`${source}: AI responses unavailable`);

      const [impressionsHistoryResult, mentionsHistoryResult] = await Promise.all([
        safePull(`impressions-history-${source}`, () => pullImpressionsHistory(source)),
        safePull(`mentions-history-${source}`, () => pullMentionsHistory(source)),
      ]);

      if (impressionsHistoryResult.ok) impressionsHistory[source] = impressionsHistoryResult.data;
      if (mentionsHistoryResult.ok) mentionsHistory[source] = mentionsHistoryResult.data;
    } else if (result.addonMissing) {
      addonStatus[source] = 'addon_not_enabled';
    } else {
      addonStatus[source] = 'error';
      warnings.push(`${source}: ${result.message}`);
    }
  }

  const activeSources = Object.entries(addonStatus)
    .filter(([, status]) => status === 'active')
    .map(([source]) => source);

  const missingAddons = Object.entries(addonStatus)
    .filter(([, status]) => status === 'addon_not_enabled')
    .map(([source]) => source);

  if (missingAddons.length > 0) {
    warnings.push(`Brand Radar addons not enabled: ${missingAddons.join(', ')}. Enable in Ahrefs to unlock AI visibility tracking.`);
  }

  const output = getArtifactEnvelope({
    source: 'ahrefs-brand-radar',
    status: activeSources.length > 0 ? 'ok' : (missingAddons.length > 0 ? 'blocked' : 'unknown'),
    blockedReason: activeSources.length > 0 ? null : (missingAddons.length > 0 ? 'brand_radar_addons_missing' : null),
    brand,
    market,
    competitors,
    generatedAt,
    unitCostEstimate: {
      overview: 250,
      history: 100,
      aiResponses: 100,
      citedPages: 100,
    },
    tracking: { promptCount, frequency },
    addonStatus,
    activeSources,
    warnings,
    historyWindow: {
      dateFrom: historyDateFrom,
      dateTo: historyDateTo,
    },
    impressions,
    mentions,
    sov,
    impressionsHistory,
    mentionsHistory,
    aiResponses,
    citedPages,
  });

  writeJson(path.join(outputDir, 'brand-radar.json'), output);

  console.log(JSON.stringify({
    ok: true,
    outputDir,
    brand,
    market,
    addonStatus,
    activeSources: activeSources.length,
    missingAddons: missingAddons.length,
    warnings,
    dataPulled: {
      impressions: Object.keys(impressions).length,
      mentions: Object.keys(mentions).length,
      sov: Object.keys(sov).length,
      impressionsHistory: Object.keys(impressionsHistory).length,
      mentionsHistory: Object.keys(mentionsHistory).length,
      aiResponses: Object.keys(aiResponses).length,
      citedPages: Object.keys(citedPages).length,
    },
  }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
