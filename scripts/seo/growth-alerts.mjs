// Never log findings. The daily job seals this file with the other private reports.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getSeoOutputDir, writeJson } from './_shared.mjs';

const day = 86400000;
const count = n => Number.isSafeInteger(n) && n >= 0;
const complete = block => Array.isArray(block?.rows) && block.rows.length > 0 &&
  !block.truncated && !block.sampled && !block.dataLossFromOtherRow &&
  !block.subjectToThresholding && !block.atRowLimit;

export function growthAlerts(read, guard, now = Date.now()) {
  const findings = [];
  const alert = (code, details = {}) => findings.push({ code, ...details });
  const change = (metric, before, after, floor) => {
    if (before >= floor && after <= before * 0.7) alert(metric + '-down', { before, after });
  };
  const coverage = read('report-coverage');
  if (coverage?.status !== 'ok') alert('incomplete-reports');
  const ranges = name => {
    const data = read(name)?.ranges;
    const a = data?.previous28;
    const b = data?.last28;
    if (Date.parse(b?.endDate) - Date.parse(b?.startDate) !== 27 * day ||
        Date.parse(a?.endDate) - Date.parse(a?.startDate) !== 27 * day ||
        Date.parse(b.startDate) - Date.parse(a.endDate) !== day ||
        now - Date.parse(b.endDate) > 4 * day || Date.parse(b.endDate) >= now) return null;
    return [a, b];
  };

  const ga = ranges('ga4-conversions');
  const sessions = ga?.map(({ events }) => {
    if (!complete(events)) return null;
    const n = name => events.rows.find(r => r.eventName === name)?.sessions;
    return { views: n('page_view'), copies: n('prompt_copied') };
  });
  if (!sessions?.every(s => count(s?.views) && s.views > 0)) alert('ga4-traffic-unavailable');
  else {
    const [a, b] = sessions;
    change('ga4-sessions', a.views, b.views, 100);
    if (!sessions.every(s => count(s.copies) && s.copies <= s.views)) alert('copy-rate-unavailable');
    else if (Math.min(a.views, b.views) >= 100 && Math.max(a.copies, b.copies) >= 10) {
      const before = a.copies / a.views;
      const after = b.copies / b.views;
      if (Math.abs(after - before) >= Math.max(0.01, before * 0.4)) {
        alert(after > before ? 'copy-rate-up' : 'copy-rate-down', { before, after });
      }
    }
  }

  const google = ranges('gsc-pages');
  if (google?.every(block => complete(block) && block.rows.every(r => count(r.clicks)))) {
    const [before, after] = google.map(block => block.rows.reduce((n, r) => n + r.clicks, 0));
    change('google-clicks', before, after, 20);
  } else alert('google-unavailable');

  const bing = read('bing-webmaster')?.rankAndTrafficStats;
  const rows = Array.isArray(bing) ? bing.map(row => ({
    date: Number(/^\/Date\((\d+)\)\/$/.exec(row.Date)?.[1]), clicks: row.Clicks,
  })).sort((a,b) => a.date - b.date).slice(-56) : [];
  if (rows.length === 56 && rows.every((r,i) => count(r.clicks) && r.date === rows[0].date + i * day)
      && now > rows[55].date && now - rows[55].date <= 5 * day) {
    const clicks = list => list.reduce((n, r) => n + r.clicks, 0);
    change('bing-clicks', clicks(rows.slice(0,28)), clicks(rows.slice(28)), 20);
  } else alert('bing-unavailable');

  const balance = read('setup-verification')?.liveProbes?.openSeoApi?.creditsRemaining;
  const until = Date.parse(guard?.expires) - now;
  if (!count(guard?.reserve) || !count(guard.balance) || !count(balance) ||
      balance > guard.balance || !(until > 0 && until <= 31 * day)) alert('budget-unverified');
  else {
    if (balance - guard.reserve <= 2000) alert('budget-near-reserve');
    if (until <= 5 * day) alert('budget-expiring');
  }
  return { generatedAt: new Date(now).toISOString(), findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = getSeoOutputDir();
  const parse = fn => { try { return JSON.parse(fn()); } catch { return null; } };
  const guard = parse(() => process.env.OPENSEO_CREDIT_GUARD);
  const read = name => parse(() => fs.readFileSync(path.join(dir, name + '.json'), 'utf8'));
  writeJson(path.join(dir, 'growth-alerts.json'), growthAlerts(read, guard));
}
