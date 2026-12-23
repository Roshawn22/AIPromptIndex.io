import { test } from 'node:test';
import assert from 'node:assert/strict';
import { growthAlerts } from '../growth-alerts.mjs';

const now = Date.parse('2026-12-23T15:00Z');
const guard = { reserve: 1000, balance: 5000, expires: '2027-01-01T00:00Z' };
const period = (startDate, endDate) => ({
  startDate, endDate, rows: [{ clicks: 50 }],
  events: { rows: [{ eventName: 'page_view', sessions: 200 }, { eventName: 'prompt_copied', sessions: 12 }] },
});
function sample() {
  const ranges = {
    previous28: period('2026-10-28', '2026-11-24'),
    last28: period('2026-11-25', '2026-12-22'),
  };
  return {
    'report-coverage': { status: 'ok' },
    'setup-verification': { liveProbes: { openSeoApi: { creditsRemaining: 4100 } } },
    'ga4-conversions': { ranges }, 'gsc-pages': { ranges },
    'bing-webmaster': { rankAndTrafficStats: Array.from({ length: 56 }, (_, i) => ({
      Date: '/Date(' + (Date.parse('2026-12-22') - i * 86400000) + ')/', Clicks: 3,
    })) },
  };
}
const codes = (data, policy = guard) => growthAlerts(name => data[name], policy, now).findings.map(f => f.code);
test('large movements use distinct sessions and adjacent comparable windows', () => {
  const data = sample();
  assert.deepEqual(codes(data), []);
  const recent = data['ga4-conversions'].ranges.last28;
  recent.events.rows[1].sessions = 22;
  assert.deepEqual(codes(data), ['copy-rate-up']);
  recent.events.rows[0].sessions = 120;
  recent.events.rows[1].sessions = 1;
  recent.rows[0].clicks = 25;
  data['bing-webmaster'].rankAndTrafficStats.slice(0,28).forEach(r => { r.Clicks = 0; });
  assert.deepEqual(codes(data), ['ga4-sessions-down', 'copy-rate-down', 'google-clicks-down', 'bing-clicks-down']);
});
test('gaps and suppression cannot masquerade as a decline', () => {
  const data = sample();
  const recent = data['ga4-conversions'].ranges.last28;
  recent.events.rows.pop();
  assert.deepEqual(codes(data), ['copy-rate-unavailable']);
  recent.events.subjectToThresholding = true;
  recent.atRowLimit = true;
  data['bing-webmaster'].rankAndTrafficStats[0].Date = data['bing-webmaster'].rankAndTrafficStats[1].Date;
  assert.deepEqual(codes(data), ['ga4-traffic-unavailable','google-unavailable','bing-unavailable']);
  assert.ok(codes({}, null).includes('incomplete-reports'));
});
test('warn before the hard reserve and before expiration without exposing balances', () => {
  const data = sample();
  const policy = { ...guard, expires: '2026-12-25T00:00Z' };
  data['setup-verification'].liveProbes.openSeoApi.creditsRemaining = 2900;
  const result = growthAlerts(name => data[name], policy, now);
  assert.deepEqual(result.findings, [{code:'budget-near-reserve'}, {code:'budget-expiring'}]);
  assert.deepEqual(codes(data, null), ['budget-unverified']);
  assert.deepEqual(codes(data, { ...guard, expires: 'bad date' }), ['budget-unverified']);
});
