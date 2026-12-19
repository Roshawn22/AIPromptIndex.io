// A narrow signature from the Bing query export. Keep original rows for investigation.
export function isSpreadsheetQuery(query) {
  return typeof query === 'string' && /\b(?:tofu|mofu|bofu)\b/i.test(query)
    && query.split(',', 11).length === 11;
}

export function summarizeQueryQuality(rows) {
  if (!Array.isArray(rows)) return null;
  const periods = new Map();
  for (const row of rows) {
    const date = row.Date;
    if (!periods.has(date)) {
      const empty = () => ({ rows: 0, clicks: 0, impressions: 0 });
      periods.set(date, { date, spreadsheetLike: empty(), other: empty() });
    }
    const period = periods.get(date);
    const bucket = isSpreadsheetQuery(row.Query) ? period.spreadsheetLike : period.other;
    bucket.rows++;
    bucket.clicks += Number(row.Clicks) || 0;
    bucket.impressions += Number(row.Impressions) || 0;
  }
  return [...periods.values()];
}
