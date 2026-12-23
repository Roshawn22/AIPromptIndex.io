// For an event, A + B - union(A, B) estimates how many users did it in both windows.
// GA4 distinct counts can be approximate. Never convert a missing row to a zero.
export function overlap(previous, current, combined) {
  if (![previous, current, combined].every((n) => Number.isSafeInteger(n) && n >= 0)) return null;
  const repeat = previous + current - combined;
  if (repeat < 0 || repeat > Math.min(previous, current)) return null;
  return { previous, current, combined, repeat, rate: previous ? repeat / previous : null };
}

export async function retentionReport(windowFor, fetchTotals) {
  const ranges = {};
  const warnings = [];
  for (const days of [7, 28]) {
    const previous = windowFor('previous', days, days);
    const current = windowFor('current', days);
    const combined = { startDate: previous.startDate, endDate: current.endDate };
    const result = { previous, current, combined, events: {} };
    ranges[days] = result;
    try {
      const totals = [];
      for (const window of [previous, current, combined]) {
        const block = await fetchTotals(window);
        if (
          block.truncated ||
          block.subjectToThresholding ||
          block.dataLossFromOtherRow ||
          block.sampled
        )
          throw new Error('Incomplete counts');
        totals.push(new Map(block.rows.map((r) => [r.eventName, r.totalUsers])));
      }
      // This series begins at rollout. Missing windows cannot establish repeat use.
      result.events.starter_copied = overlap(...totals.map((group) => group.get('starter_copied')));
      for (const event of ['page_view', 'prompt_copied']) {
        const counts = overlap(...totals.map((group) => group.get(event)));
        result.events[event] = counts;
        if (!counts) warnings.push('Missing or inconsistent ' + event + ' totals for ' + days + ' days');
      }
    } catch {
      warnings.push('Retention unavailable or limited for ' + days + ' days');
    }
  }
  return { ranges, warnings };
}
