import assert from 'node:assert/strict';
import test from 'node:test';
import { overlap, retentionReport } from '../retention.mjs';
import { buildDateWindow } from '../_shared.mjs';

test('retention uses users in both adjacent windows and excludes impossible counts', () => {
  assert.deepEqual(overlap(10, 12, 16), {
    previous: 10,
    current: 12,
    combined: 16,
    repeat: 6,
    rate: 0.6,
  });
  assert.equal(overlap(0, 10, 10).rate, null);
  for (const args of [
    [3, 2, 7],
    [3, 8, 5],
    [3, undefined, 4],
    [4, -1, 4],
  ]) {
    assert.equal(overlap(...args), null);
  }
});

test('repeat visitors and repeat copiers use independent 7 and 28 day counts', async () => {
  const { ranges, warnings } = await retentionReport(buildDateWindow, async (w) => ({
    rows: [
      { eventName: 'page_view', totalUsers: w.label ? 20 : 37 },
      { eventName: 'prompt_copied', totalUsers: w.label ? 4 : 7 },
    ],
  }));
  assert.deepEqual(warnings, []);
  for (const days of [7, 28]) {
    const { previous, current, events, combined } = ranges[days];
    assert.equal(Date.parse(current.startDate) - Date.parse(previous.startDate), days * 86400000);
    assert.equal(
      Date.parse(combined.endDate) - Date.parse(combined.startDate),
      (2 * days - 1) * 86400000,
    );
    assert.equal(events.page_view.repeat, 3);
    assert.equal(events.prompt_copied.rate, 0.25);
  }
});

test('absent, restricted or incomplete numbers are never reported as zero retention', async () => {
  for (const flag of ['sampled', 'truncated', 'subjectToThresholding', 'dataLossFromOtherRow']) {
    const result = await retentionReport(buildDateWindow, async () => ({ [flag]: true, rows: [] }));
    assert.deepEqual(result.ranges[7].events, {});
    assert.equal(result.warnings.length, 2);
  }
  const result = await retentionReport(buildDateWindow, async () => ({ rows: [] }));
  assert.equal(result.ranges[28].events.prompt_copied, null);
  assert.equal(result.warnings.length, 4);
});

test('starter repeat estimates require three observed windows', async () => {
  for (const missing of [true, false]) {
    const { ranges, warnings } = await retentionReport(buildDateWindow, async w => ({
      rows: ['page_view', 'prompt_copied', 'starter_copied']
        .filter(name => !(missing && name === 'starter_copied' && w.label === 'previous'))
        .map(eventName => ({ eventName, totalUsers: w.label ? 3 : 5 })),
    }));
    assert.deepEqual(warnings, []);
    assert.equal(ranges[7].events.starter_copied?.repeat ?? null, missing ? null : 1);
  }
});
