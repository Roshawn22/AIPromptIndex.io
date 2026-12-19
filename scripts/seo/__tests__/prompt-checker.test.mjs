import test from 'node:test';
import assert from 'node:assert/strict';
import { assemblePrompt, checkPrompt, unfinishedFields } from '../../../src/lib/prompt-checker.ts';

test('checker separates an empty prompt, simple request and detailed brief', () => {
  assert.equal(checkPrompt('  ').filter(Boolean).length, 0);
  assert.equal(checkPrompt('Write something').filter(Boolean).length, 1);
  const draft = 'Summarize these notes for project leads in a table. Keep it under 120 words.';
  assert.equal(checkPrompt(draft).filter(Boolean).length, 5);
  assert.equal(checkPrompt('Input:   ').filter(Boolean).length, 0);
});

test('added instructions use stable headings and leave the draft intact', () => {
  const draft = '<img onerror="bad()">\n  keep this line';
  const details = ['', 'notes', 'a friend', '  ', 'flag gaps'];
  const result = assemblePrompt(draft, details);
  assert.equal(result, draft + '\n\nContext: notes\nAudience: a friend\nLimits: flag gaps');
  assert.equal(checkPrompt(result).filter(Boolean).length, 3);
  assert.equal(assemblePrompt(draft, []), draft);
});

test('checker flags repeated template fields once and ignores ordinary array indices', () => {
  assert.deepEqual(unfinishedFields('[TOPIC] {{reader}} [TOPIC] x[5] [a]'), ['[TOPIC]', '{{reader}}']);
  assert.deepEqual(unfinishedFields('['.repeat(50000)), []);
});
