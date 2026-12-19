import fs from 'node:fs';
import path from 'node:path';

import {
  callOpenSeoMcp,
  fetchDataForSeoLive,
  getDataForSeoAuthHeader,
  getOpenSeoMcpKey,
  getSeoOutputDir,
  listOpenSeoMcpTools,
  numberValue,
  optionalEnv,
  readJson,
  uniqueBy,
  writeJson,
} from './_shared.mjs';

const outputDir = getSeoOutputDir();
const target = optionalEnv('OPENSEO_TARGET', optionalEnv('AHREFS_TARGET', 'aipromptindex.io'));
const locationCode = Number(optionalEnv('OPENSEO_LOCATION_CODE', '2840'));
const languageCode = optionalEnv('OPENSEO_LANGUAGE_CODE', 'en');
const seedPath = optionalEnv('SEO_SEED_KEYWORDS_PATH', 'scripts/config/seed-keywords.json');
const suggestionLimit = Number(optionalEnv('OPENSEO_SUGGESTION_LIMIT', '20'));
const seedCap = Number(optionalEnv('OPENSEO_SEED_CAP', '8'));
const competitorKeywordLimit = Number(optionalEnv('OPENSEO_COMPETITOR_KEYWORD_LIMIT', '50'));
const competitorCap = Number(optionalEnv('OPENSEO_COMPETITOR_CAP', '5'));

function loadSeedKeywords() {
  const filePath = path.isAbsolute(seedPath) ? seedPath : path.join(process.cwd(), seedPath);
  if (!fs.existsSync(filePath)) return [];
  const payload = readJson(filePath);
  return (payload.keywords || []).slice(0, seedCap);
}

async function safeLive(name, endpointPath, task, warnings) {
  try {
    return await fetchDataForSeoLive(endpointPath, task);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    warnings.push(`${name} unavailable: ${message}`);
    return { cost: 0, result: [] };
  }
}

async function resolveOpenSeoProjectId() {
  const explicit = optionalEnv('OPENSEO_PROJECT_ID');
  if (explicit) return explicit;

  const listed = await callOpenSeoMcp('list_projects', {});
  const projects = Array.isArray(listed.projects) ? listed.projects : [];
  const match = projects.find((project) => {
    const domain = String(project.domain || '').replace(/^www\./, '');
    return domain === target || project.name === 'AIPromptIndex';
  });
  return match?.id || match?._id || null;
}

function buildToolArgs(tool, values) {
  const props = tool?.inputSchema?.properties || {};
  const args = {};
  for (const key of Object.keys(props)) {
    if (values[key] !== undefined && values[key] !== null) {
      args[key] = values[key];
    }
  }
  return args;
}

function findMatchingTool(tools, patterns) {
  for (const pattern of patterns) {
    const match = tools.find((tool) => pattern.test(tool.name));
    if (match) return match;
  }
  return null;
}

function extractRows(payload, candidateKeys) {
  if (!payload || typeof payload !== 'object') return [];
  for (const key of candidateKeys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.rows)) return payload.rows;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}

async function pullViaOpenSeoMcp(generatedAt, warnings) {
  const tools = await listOpenSeoMcpTools();
  const projectId = await resolveOpenSeoProjectId();

  writeJson(path.join(outputDir, 'openseo-mcp-tools.json'), {
    source: 'openseo-mcp',
    generatedAt,
    projectId,
    tools: tools.map((tool) => ({
      name: tool.name,
      description: tool.description || '',
      required: tool.inputSchema?.required || [],
      properties: Object.keys(tool.inputSchema?.properties || {}),
    })),
  });

  const baseValues = {
    projectId,
    target,
    domain: target,
    scope: 'domain',
    locationCode,
    location_code: locationCode,
    languageCode,
    language_code: languageCode,
    includeSubdomains: true,
    include_subdomains: true,
    limit: suggestionLimit,
  };

  let backlinksSummary = null;
  let backlinkRows = [];
  let referringDomains = [];

  const backlinksSummaryTool = findMatchingTool(tools, [
    /^get_backlinks_overview$/i,
    /backlink.*(summary|overview|stats)/i,
  ]);
  const backlinksListTool = findMatchingTool(tools, [
    /^get_backlinks_profile$/i,
    /^(get_)?backlinks$/i,
    /backlink.*list/i,
  ]);
  const refDomainsTool = findMatchingTool(tools, [
    /referring_domains/i,
    /refdomains/i,
  ]);

  if (backlinksSummaryTool) {
    try {
      backlinksSummary = await callOpenSeoMcp(
        backlinksSummaryTool.name,
        buildToolArgs(backlinksSummaryTool, baseValues),
      );
    } catch (error) {
      warnings.push(`${backlinksSummaryTool.name} failed: ${error instanceof Error ? error.message : error}`);
    }
  }

  if (backlinksListTool && backlinksListTool.name !== backlinksSummaryTool?.name) {
    try {
      const payload = await callOpenSeoMcp(
        backlinksListTool.name,
        buildToolArgs(backlinksListTool, { ...baseValues, page: 1, pageSize: 50, hideSpam: false }),
      );
      backlinkRows = extractRows(payload, ['backlinks', 'links']);
      if (!backlinksSummary && payload && typeof payload === 'object') {
        backlinksSummary = payload.summary || payload.overview || payload.metrics || payload;
      }
    } catch (error) {
      warnings.push(`${backlinksListTool.name} failed: ${error instanceof Error ? error.message : error}`);
    }
  }

  if (refDomainsTool) {
    try {
      const payload = await callOpenSeoMcp(
        refDomainsTool.name,
        buildToolArgs(refDomainsTool, { ...baseValues, limit: 50 }),
      );
      referringDomains = extractRows(payload, ['referringDomains', 'referring_domains', 'domains']);
    } catch (error) {
      warnings.push(`${refDomainsTool.name} failed: ${error instanceof Error ? error.message : error}`);
    }
  }

  if (!backlinksSummaryTool && !backlinksListTool && !refDomainsTool) {
    warnings.push(
      `No backlink tool advertised by OpenSEO MCP tools/list (${tools.map((t) => t.name).join(', ') || 'none'}).`,
    );
  }

  const seeds = loadSeedKeywords();
  const keywordIdeasTool = findMatchingTool(tools, [
    /keyword_ideas/i,
    /keyword_suggestions/i,
    /related_keywords/i,
    /research_keyword/i,
    /keyword_overview/i,
  ]);

  const suggestions = [];
  if (keywordIdeasTool) {
    for (const seed of seeds) {
      try {
        const payload = await callOpenSeoMcp(
          keywordIdeasTool.name,
          buildToolArgs(keywordIdeasTool, {
            ...baseValues,
            keyword: seed,
            keywords: [seed],
            seedKeyword: seed,
            query: seed,
          }),
        );
        const rows = extractRows(payload, ['keywords', 'suggestions', 'ideas']);
        for (const item of rows) {
          const keyword = item.keyword || item.keyword_data?.keyword || '';
          if (!keyword) continue;
          suggestions.push({
            seed,
            keyword,
            volume: numberValue(item.searchVolume ?? item.search_volume ?? item.volume ?? item.keyword_info?.search_volume),
            competition: numberValue(item.competition ?? item.keywordDifficulty ?? item.keyword_info?.competition),
            cpc: numberValue(item.cpc ?? item.keyword_info?.cpc),
          });
        }
      } catch (error) {
        warnings.push(`${keywordIdeasTool.name}(${seed}) failed: ${error instanceof Error ? error.message : error}`);
      }
    }
  } else {
    warnings.push('No keyword ideas tool advertised by OpenSEO MCP tools/list.');
  }

  const competitorsTool = findMatchingTool(tools, [
    /competitors/i,
    /domain_competitors/i,
  ]);
  let competitorRows = [];
  if (competitorsTool) {
    try {
      const payload = await callOpenSeoMcp(
        competitorsTool.name,
        buildToolArgs(competitorsTool, { ...baseValues, limit: competitorCap }),
      );
      competitorRows = extractRows(payload, ['competitors', 'domains']);
      if (competitorRows.length > 0) {
        writeJson(path.join(outputDir, 'openseo-competitors.json'), {
          source: 'openseo-mcp',
          target,
          generatedAt,
          warnings,
          rows: competitorRows,
        });
      }
    } catch (error) {
      warnings.push(`${competitorsTool.name} failed: ${error instanceof Error ? error.message : error}`);
    }
  }

  writeJson(path.join(outputDir, 'openseo-backlinks.json'), {
    source: 'openseo-mcp',
    target,
    projectId,
    generatedAt,
    warnings,
    toolsUsed: [backlinksSummaryTool?.name, backlinksListTool?.name, refDomainsTool?.name].filter(Boolean),
    summary: backlinksSummary,
    backlinks: backlinkRows,
    referringDomains,
  });
  writeJson(path.join(outputDir, 'openseo-keyword-ideas.json'), {
    source: 'openseo-mcp',
    generatedAt,
    warnings,
    toolUsed: keywordIdeasTool?.name || null,
    seeds,
    rows: uniqueBy(suggestions.filter((row) => row.keyword), (row) => `${row.seed}::${row.keyword}`),
  });
  writeJson(path.join(outputDir, 'openseo-competitor-keywords.json'), {
    source: 'openseo-mcp',
    generatedAt,
    warnings,
    competitorCount: competitorRows.length,
    rows: [],
  });

  console.log(JSON.stringify({
    ok: true,
    provider: 'openseo-mcp',
    outputDir,
    projectId,
    discoveredToolCount: tools.length,
    discoveredTools: tools.map((t) => t.name),
    backlinkRowCount: backlinkRows.length,
    referringDomainCount: referringDomains.length,
    suggestionCount: suggestions.length,
    competitorCount: competitorRows.length,
    warnings,
  }, null, 2));
}

async function main() {
  const generatedAt = new Date().toISOString();
  const warnings = [];
  const costs = [];

  if (getOpenSeoMcpKey()) {
    await pullViaOpenSeoMcp(generatedAt, warnings);
    return;
  }

  if (!getDataForSeoAuthHeader()) {
    console.log(JSON.stringify({
      ok: true,
      skipped: true,
      outputDir,
      warning: 'OPENSEO_API_KEY or DATAFORSEO_API_KEY is not set',
    }, null, 2));
    return;
  }

  const backlinks = await safeLive('backlinks-summary', 'backlinks/summary/live', {
    target,
    include_subdomains: true,
  }, warnings);
  costs.push({ name: 'backlinks-summary', cost: backlinks.cost });

  const seeds = loadSeedKeywords();
  const suggestions = [];
  for (const keyword of seeds) {
    const payload = await safeLive(`keyword-suggestions:${keyword}`, 'dataforseo_labs/google/keyword_suggestions/live', {
      keyword,
      location_code: locationCode,
      language_code: languageCode,
      limit: suggestionLimit,
    }, warnings);
    costs.push({ name: `keyword-suggestions:${keyword}`, cost: payload.cost });
    const items = Array.isArray(payload.result?.[0]?.items) ? payload.result[0].items : [];
    for (const item of items) {
      suggestions.push({
        seed: keyword,
        keyword: item.keyword || '',
        volume: numberValue(item.keyword_info?.search_volume),
        competition: numberValue(item.keyword_info?.competition),
        cpc: numberValue(item.keyword_info?.cpc),
      });
    }
  }

  const competitorsPath = path.join(outputDir, 'openseo-competitors.json');
  const competitorRows = fs.existsSync(competitorsPath)
    ? (readJson(competitorsPath).rows || []).slice(0, competitorCap)
    : [];

  const competitorKeywords = [];
  for (const competitor of competitorRows) {
    const domain = competitor.domain;
    if (!domain) continue;
    const payload = await safeLive(`competitor-keywords:${domain}`, 'dataforseo_labs/google/ranked_keywords/live', {
      target: domain,
      location_code: locationCode,
      language_code: languageCode,
      item_types: ['organic'],
      limit: competitorKeywordLimit,
      historical_serp_mode: 'live',
    }, warnings);
    costs.push({ name: `competitor-keywords:${domain}`, cost: payload.cost });
    const items = Array.isArray(payload.result?.[0]?.items) ? payload.result[0].items : [];
    for (const item of items) {
      const serp = item?.ranked_serp_element?.serp_item || {};
      competitorKeywords.push({
        domain,
        keyword: item?.keyword_data?.keyword || '',
        best_position: numberValue(serp.rank_group || serp.rank_absolute),
        volume: numberValue(item?.keyword_data?.keyword_info?.search_volume),
        sum_traffic: numberValue(item?.keyword_data?.keyword_info?.etv),
      });
    }
  }

  const backlinksSummary = Array.isArray(backlinks.result) ? backlinks.result[0] : null;

  writeJson(path.join(outputDir, 'openseo-backlinks.json'), {
    source: 'openseo-dataforseo',
    target,
    generatedAt,
    warnings,
    summary: backlinksSummary || null,
  });
  writeJson(path.join(outputDir, 'openseo-keyword-ideas.json'), {
    source: 'openseo-dataforseo',
    generatedAt,
    warnings,
    seeds,
    rows: uniqueBy(suggestions.filter((row) => row.keyword), (row) => `${row.seed}::${row.keyword}`),
  });
  writeJson(path.join(outputDir, 'openseo-competitor-keywords.json'), {
    source: 'openseo-dataforseo',
    generatedAt,
    warnings,
    rows: competitorKeywords.filter((row) => row.keyword),
  });

  console.log(JSON.stringify({
    ok: true,
    outputDir,
    suggestionCount: suggestions.length,
    competitorKeywordCount: competitorKeywords.length,
    totalCost: costs.reduce((sum, row) => sum + numberValue(row.cost), 0),
    warnings,
  }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
