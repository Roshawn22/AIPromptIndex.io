import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const repoUrl = new URL('../../../', import.meta.url);

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(new URL(relativePath, repoUrl), 'utf8'));
}

test('near-page-one ranking pages have unique editorial sections and related links', () => {
  const bestof = readJson('src/data/seo/bestof-pages.json');
  const audiences = readJson('src/data/seo/audience-pages.json');
  const toolCategories = readJson('src/data/seo/tool-category-pages.json');

  const gemini = bestof.find((page) => page.slug === 'gemini-prompts');
  const stableDiffusion = bestof.find((page) => page.slug === 'stable-diffusion-prompts');
  const cursorBest = bestof.find((page) => page.slug === 'cursor-ai-prompts');
  const cursorCoding = toolCategories.find((page) => page.tool === 'cursor' && page.category === 'coding');
  const smallBusiness = audiences.find((page) => page.slug === 'small-business');

  const pages = [gemini, stableDiffusion, cursorBest, cursorCoding, smallBusiness];
  assert.equal(pages.every(Boolean), true);

  const sectionHeadings = [];
  for (const page of pages) {
    assert.ok(page.lastReviewed);
    assert.ok(Array.isArray(page.sections) && page.sections.length >= 3);
    assert.ok(Array.isArray(page.relatedLinks) && page.relatedLinks.length >= 3);
    assert.ok(Array.isArray(page.exampleSlugs) && page.exampleSlugs.length >= 3);
    for (const section of page.sections) {
      assert.ok(section.heading);
      assert.ok(section.body.length > 120);
      sectionHeadings.push(section.heading);
    }
  }

  assert.equal(new Set(sectionHeadings).size, sectionHeadings.length);

  const geminiHrefs = gemini.relatedLinks.map((link) => link.href);
  assert.ok(geminiHrefs.includes('/best/chatgpt-prompts/'));
  assert.ok(geminiHrefs.includes('/best/claude-prompts/'));

  const sdHrefs = stableDiffusion.relatedLinks.map((link) => link.href);
  assert.ok(sdHrefs.includes('/best/midjourney-prompts/'));

  assert.ok(cursorBest.relatedLinks.some((link) => link.href === '/prompts/cursor/coding/'));
  assert.ok(cursorCoding.relatedLinks.some((link) => link.href === '/best/cursor-ai-prompts/'));
  assert.ok(smallBusiness.relatedLinks.some((link) => link.href === '/best/business-prompts/'));
  assert.ok(smallBusiness.relatedLinks.some((link) => link.href === '/guides/chatgpt-for-business/'));
});

test('reviewed collections include working examples and distinct editorial copy', () => {
  const headings = new Set();
  const membership = readJson('src/data/seo/audience-membership.json').pages;
  const sources = ['bestof', 'audience', 'tool-category'];
  for (const source of sources) {
    for (const page of readJson(`src/data/seo/${source}-pages.json`)) {
      if (!page.exampleSlugs?.length) continue;
      assert.match(page.lastReviewed, /^\d{4}-\d{2}-\d{2}$/, page.title);
      assert.equal(new Set(page.exampleSlugs).size, page.exampleSlugs.length, page.title);
      for (const slug of page.exampleSlugs) {
        const prompt = readJson(`src/data/prompts/${slug}.json`);
        assert.equal(prompt.slug, slug);
        if (source === 'audience') assert.ok(slug in membership[page.slug], `${page.slug} · ${slug}`);
        if (source === 'tool-category') {
          assert.equal(prompt.tool, page.tool, slug);
          assert.equal(prompt.category, page.category, slug);
        }
        if (page.filter?.promptSlugs) assert.ok(page.filter.promptSlugs.includes(slug), slug);
      }
      for (const section of page.sections) {
        assert.ok(!headings.has(section.heading), section.heading);
        headings.add(section.heading);
      }
    }
  }
});

test('authored prompt answers are complete and specific to a single page', () => {
  const answers = new Set();
  const folder = new URL('src/data/prompts/', repoUrl);
  for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.json'))) {
    const data = readJson('src/data/prompts/' + file);
    if (!data.faqs) continue;
    assert.ok(data.lastUpdated >= data.dateAdded, file);
    assert.equal(new Set(data.faqs.map(({ q }) => q)).size, data.faqs.length, file);
    for (const { q, a } of data.faqs) {
      assert.match(q, /\?$/, file);
      assert.doesNotMatch(a, /(\.\.\.|…)$/, file);
      assert.ok(!answers.has(a), file);
      answers.add(a);
    }
  }
  assert.ok(answers.size > 0);
});

test('prompt next steps point to existing, distinct public pages', () => {
  const steps = readJson('src/data/seo/next-steps.json');
  const targets = new Set([
    ...readJson('src/data/seo/bestof-pages.json').map(p => `/best/${p.slug}/`),
    ...readJson('src/data/seo/audience-pages.json').map(p => `/prompts/for/${p.slug}/`),
    ...readJson('src/data/seo/tool-category-pages.json').map(p => `/prompts/${p.tool}/${p.category}/`),
    ...fs.readdirSync(new URL('src/data/prompts/', repoUrl)).filter(f => f.endsWith('.json'))
      .map(f => `/prompts/${f.slice(0, -5)}/`),
  ]);
  for (const [slug, step] of Object.entries(steps)) {
    assert.ok(targets.has(`/prompts/${slug}/`), slug);
    assert.ok(targets.has(step.href), step.href);
    assert.notEqual(step.href, `/prompts/${slug}/`);
    assert.ok(step.label.trim() && step.lead.trim(), slug);
  }
  assert.ok(new Set(Object.values(steps).map(step => step.href)).size >= 56);
});

test('cover letter scenarios are copyable and the worked example uses the editable template', () => {
  const examples = readJson('src/data/seo/cover-letter-examples.json');
  const page = readJson('src/data/seo/bestof-pages.json').find(p => p.slug === 'chatgpt-cover-letter-prompts');
  const template = readJson('src/data/prompts/cover-letter-customizer.json');
  assert.ok(page.filter.promptSlugs.includes(template.slug));
  assert.ok(examples.length >= 4);
  assert.equal(new Set(examples.map(e => e.slug)).size, examples.length);
  for (const { title, slug, promptText } of examples) {
    assert.ok(title.trim());
    assert.match(slug, /^cover-letter-[a-z-]+$/);
    assert.match(promptText, /\[[A-Z ]+\]/);
  }
  const fields = Object.fromEntries(template.variables.map(v => [v.name, v.example]));
  const used = [...template.promptText.matchAll(/\[([A-Z_]+)\]/g)].map(m => m[1]);
  assert.deepEqual(new Set(used), new Set(Object.keys(fields)));
  assert.ok(fields.KEY_REQUIREMENTS);
  assert.ok(template.exampleOutput.includes(fields.COMPANY_NAME));
  assert.ok(template.exampleOutput.split('\n\n')[1]?.length > 80);
  assert.doesNotMatch(template.exampleOutput, /\.\.\.|…|\[[A-Z_]+\]/);
});
