import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const data = path => JSON.parse(readFileSync(new URL('../../../src/data/' + path + '.json', import.meta.url), 'utf8'));

test('collection examples lead to relevant prompts with unique copy identifiers', () => {
  const lessons = data('seo/collection-lessons');
  const pages = data('seo/bestof-pages');
  const ids = new Set();
  for (const [key, lesson] of Object.entries(lessons)) {
    assert.ok(lesson.title.length <= 44 && lesson.description.length <= 160, key);
    const filter = key === 'marketing' ? { category: key } : pages.find(p => p.slug === key).filter;
    for (const e of lesson.examples) {
      const prompt = data('prompts/' + e.template);
      assert.ok(e.promptText && e.note);
      if (filter.category) assert.equal(prompt.category, filter.category);
      if (filter.tool) assert.equal(prompt.tool, filter.tool);
      if (filter.promptSlugs) assert.ok(filter.promptSlugs.includes(prompt.slug));
      assert.ok(!ids.has(key + '-' + e.id));
      ids.add(key + '-' + e.id);
    }
  }
  const [base, ...completed] = lessons['prompt-templates'].examples;
  assert.equal(base.promptText.match(/\[[A-Z ]+\]/g).length, 4);
  for (const e of completed) assert.doesNotMatch(e.promptText, /\[/);
});

test('quiz and regression examples match the editor fields', () => {
  for (const slug of ['interactive-quiz-creator', 'cursor-test-writer']) {
    const p = data('prompts/' + slug);
    const used = [...p.promptText.matchAll(/\[([A-Z_]+)\]/g)].map(m => m[1]);
    const fields = Object.fromEntries(p.variables.map(v => [v.name, v.example]));
    assert.deepEqual(new Set(used), new Set(Object.keys(fields)));
    if (slug === 'cursor-test-writer') {
      assert.ok(p.exampleOutput.includes(fields.CODE_BLOCK));
      assert.ok(p.exampleOutput.includes(fields.CODE_BLOCK.replace(' > ', ' >= ')));
    } else {
      assert.ok(p.exampleOutput.includes(fields.TOPICS));
      const [quiz, key] = p.exampleOutput.split('Answer key');
      for (const s of [quiz, key]) assert.equal(s.match(/^\d+\. /gm).length, Number(fields.QUESTION_COUNT));
      for (const [, quote] of key.matchAll(/“([^”]+)”/g)) {
        assert.ok(fields.TOPICS.includes(quote));
      }
    }
  }
});
