import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetedCalls } from '../openseo-budget.mjs';

const now = Date.parse('2026-12-23T00:00:00Z');
const policy = JSON.stringify({ reserve: 2000, balance: 6000, expires: '2026-12-31T00:00:00Z' });
const blocked = /budget check blocked/;

test('invalid or expired policies prevent even the preflight', async () => {
  let calls = 0;
  for (const bad of ['', '{}', null, policy.replace('2000', '-1'), policy.replace('2026', '2027')]) {
    await assert.rejects(budgetedCalls(() => calls++, bad, () => now)('paid'), blocked);
  }
  await assert.rejects(budgetedCalls(() => calls++, policy, () => now + 8 * 86400000)('paid'), blocked);
  assert.equal(calls, 0);
});

test('reject low, unverified or increased balances, without leaking account responses', async () => {
  for (const creditsRemaining of [undefined, null, '5000', 3000, 0, 6001, 3000.1]) {
    const log = [];
    const call = budgetedCalls(name => {
      log.push(name);
      return { mode: 'hosted', creditsRemaining };
    }, policy, () => now);
    await assert.rejects(call('paid'), blocked);
    await assert.rejects(call('retry'), blocked);
    assert.deepEqual(log, ['whoami']);
  }
  const failed = budgetedCalls(() => { throw Error('private'); }, policy, () => now);
  await assert.rejects(failed('paid'), err => blocked.test(err.message) && !err.message.includes('private'));
});

test('a fresh balance precedes every request and changes can halt the whole pull', async () => {
  for (const last of [5500, 4100, 3000]) {
    const balances = [5200, 5100, last];
    const log = [];
    const call = budgetedCalls(name => {
      log.push(name);
      return name === 'whoami' ? { mode: 'hosted', creditsRemaining: balances.shift() } : 'ok';
    }, policy, () => now);
    assert.equal(await call('first'), 'ok');
    assert.equal(await call('second'), 'ok');
    await assert.rejects(call('third'), blocked);
    await assert.rejects(call('fourth'), blocked);
    assert.deepEqual(log, ['whoami', 'first', 'whoami', 'second', 'whoami']);
  }
});
