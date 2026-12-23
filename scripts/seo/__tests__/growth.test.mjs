import test from 'node:test';
import assert from 'node:assert/strict';
import { referralSources } from '../referrals.mjs';
import { growthEvents } from '../../../src/lib/growth-events.mjs';

test('referral filter includes campaign tags, specific publishers and the previous sources', () => {
  for (const source of [
    'cte.ku.edu',
    'guides.library.ttu.edu',
    'github',
    'GitHub.com',
    'www.find-extensions.com',
    'datascienceweekly.org',
    'datascienceweekly.substack.com',
    'www.flowingdata.com',
    'data-is-plural.com',
    'bing',
    'www.bing.com',
    'chatgpt.com',
    'perplexity.ai',
    'ai.duososo.com',
    'gemini.google.com',
  ])
    assert.ok(referralSources.test(source), source);
  for (const source of [
    'githubXcom',
    'notgithub.com',
    'other.substack.com',
    'github.com.example.org',
    '(direct)',
  ]) {
    assert.ok(!referralSources.test(source), source);
  }
});

test('campaign metrics fit event name limits and include both test arms', () => {
  assert.equal(new Set(growthEvents).size, growthEvents.length);
  for (const name of growthEvents) assert.match(name, /^[a-z][a-z_0-9]{0,39}$/);
  for (const arm of ['offer', 'control']) {
    for (const suffix of ['', '_click', '_store']) {
      assert.ok(growthEvents.includes(`post_copy_${arm}${suffix}`));
    }
  }
});
