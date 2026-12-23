import { numberValue, uniqueBy } from './_shared.mjs';

const key = value => value.trim().toLowerCase().replace(/\s+/g, ' ');
const domainKey = value => String(value || '').trim().toLowerCase().replace(/^www\./, '');

export function rankedKeywords(items) {
  if (!Array.isArray(items)) throw new Error('Expected ranked keyword rows');
  return items.map(item => {
    const data = item.keyword_data ?? item;
    const info = data.keyword_info ?? data;
    const serp = item.ranked_serp_element?.serp_item ?? item;
    return {
      keyword: data.keyword?.trim() || '',
      best_position: numberValue(serp.rank_group ?? serp.rank_absolute ?? serp.position ?? serp.rank),
      best_position_diff: 0,
      best_position_url: serp.url || serp.relative_url || '',
      volume: numberValue(info.search_volume ?? info.searchVolume ?? info.volume),
      sum_traffic: numberValue(serp.etv ?? info.etv ?? data.impressions_info?.etv ?? item.estimatedTraffic),
    };
  }).filter(row => row.keyword && row.best_position > 0);
}

// Keep the research calls bounded even if a seed file or environment setting changes.
export async function research({ call, projectId, target, locationCode, languageCode, seeds,
  suggestionLimit, competitorCap, competitorKeywordLimit, warnings }) {
  const market = { locationCode, languageCode };
  const terms = uniqueBy(seeds.map(s => s.trim()).filter(Boolean), key).slice(0, 8);
  const ideas = new Map();
  const competitorKeywords = [];
  const cap = Math.min(5, competitorCap);
  const limit = Math.min(100, competitorKeywordLimit);
  if (!projectId || !terms.length || ![cap, limit, suggestionLimit].every(n => Number.isInteger(n) && n > 0)) {
    throw new Error('Invalid project, seed list or research limits');
  }
  for (let i = 0; i < terms.length; i += 5) {
    const batch = terms.slice(i, i + 5);
    try {
      const { results } = await call('research_keywords', {
        projectId, seeds: batch.map(seed => ({ seed, ...market })), resultLimit: 150,
      });
      for (const seed of batch) {
        const result = results.find(r => r.seed === seed);
        if (result?.partial) warnings.push('Partial seed research');
        if (!result?.ok || !Array.isArray(result.rows)) {
          warnings.push('Missing seed research');
          continue;
        }
        for (const item of result.rows.slice(0, suggestionLimit)) {
          const keyword = (item.keyword ?? item.keyword_data?.keyword)?.trim();
          if (!keyword) continue;
          const info = item.keyword_info ?? item.keyword_data?.keyword_info ?? item;
          const existing = ideas.get(key(keyword));
          if (existing) {
            if (!existing.seeds.includes(seed)) existing.seeds.push(seed);
            continue;
          }
          ideas.set(key(keyword), {
            seed, seeds: [seed], keyword,
            volume: numberValue(info.searchVolume ?? info.search_volume ?? info.volume),
            competition: numberValue(info.competition ?? info.keywordDifficulty),
            cpc: numberValue(info.cpc),
          });
        }
      }
    } catch {
      warnings.push('Keyword seed batch failed');
    }
  }

  const own = domainKey(target);
  let competitors = [];
  try {
    const result = await call('find_serp_competitors', {
      projectId, ...market, keywords: terms, excludeDomains: [own],
      resultTypes: ['organic'], limit: cap,
    });
    competitors = uniqueBy(result.competitors.map(item => ({
      domain: domainKey(item.domain ?? item.target),
      keywords_matched: numberValue(item.keywordCount ?? item.keywords_count ?? item.keywordsCount ?? item.count),
      traffic: numberValue(item.estimatedTraffic ?? item.etv ?? item.traffic),
    })).filter(({ domain }) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) &&
      domain !== own && !domain.endsWith('.' + own)), item => item.domain).slice(0, cap);
  } catch {
    warnings.push('Competitor discovery failed');
  }
  for (const { domain } of competitors) {
    try {
      const data = await call('get_ranked_keywords', {
        projectId, ...market, target: domain, scope: 'domain', resultTypes: ['organic'], limit,
      });
      const rows = rankedKeywords(data.keywords).slice(0, limit);
      if (!rows.length) warnings.push('No ranked keywords for a competitor');
      for (const row of rows) competitorKeywords.push({ ...row, domain });
    } catch {
      warnings.push('Competitor rankings unavailable');
    }
  }
  return {
    suggestions: [...ideas.values()], competitors,
    competitorKeywords: uniqueBy(competitorKeywords, r => r.domain + ' ' + key(r.keyword)),
  };
}
