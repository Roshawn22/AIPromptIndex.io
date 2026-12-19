import test from 'node:test';
import assert from 'node:assert/strict';
import { isSpreadsheetQuery, summarizeQueryQuality } from '../bing-quality.mjs';

test('spreadsheet signature requires both a long row and a funnel stage', () => {
  const query = 'topic,phrase,MoFu,10,20,US,en,yes,copy,one,other';
  assert.ok(isSpreadsheetQuery(query));
  assert.ok(!isSpreadsheetQuery('how to cook tofu, with spices'));
  assert.ok(!isSpreadsheetQuery(query.replace('MoFu', 'example')));
  const rows = [
    { Query: query, Date: 'week1', Clicks: 0, Impressions: 123 },
    { Query: 'prompts', Date: 'week1', Clicks: 4, Impressions: 12 },
    { Query: 'templates', Date: 'week2', Clicks: 2, Impressions: 7 },
  ];
  const totals = summarizeQueryQuality(rows);
  assert.equal(totals.length, 2);
  assert.deepEqual(totals[0].spreadsheetLike, { rows: 1, clicks: 0, impressions: 123 });
  assert.deepEqual(totals[0].other, { rows: 1, clicks: 4, impressions: 12 });
  assert.equal(totals[1].spreadsheetLike.rows, 0);
  assert.equal(summarizeQueryQuality(null), null);
  assert.equal(rows[0].Query, query);
});
