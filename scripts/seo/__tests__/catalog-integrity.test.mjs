import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { getPromptsForBestOf } from '../../../src/lib/bestof.ts';

// Guards the catalog data the pages are built from. Each check here corresponds to a
// defect that shipped: a collection whose filter matched nothing, prompts whose
// placeholders were never declared as variables, and links to guides that do not exist.

const repoRoot = path.resolve(import.meta.dirname, '../../..');
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(repoRoot, relativePath), 'utf8'));
const listSlugs = (relativeDir, extension) => fs.readdirSync(path.join(repoRoot, relativeDir))
  .filter((name) => name.endsWith(extension))
  .map((name) => name.slice(0, -extension.length));

const prompts = listSlugs('src/data/prompts', '.json').map((slug) => ({
  file: `${slug}.json`,
  data: readJson(`src/data/prompts/${slug}.json`),
}));
const tools = new Set(readJson('src/data/tools/tools.json').map((tool) => tool.slug));
const categories = new Set(readJson('src/data/categories/categories.json').map((category) => category.slug));
const guideUrls = new Set([
  ...listSlugs('src/data/guides', '.md').map((slug) => `/guides/${slug}/`),
  ...listSlugs('src/data/blog', '.md').map((slug) => `/blog/${slug}/`),
]);

// Placeholders that appear in prompt text as illustration rather than as a slot to fill.
const ILLUSTRATIVE_PLACEHOLDERS = new Set(['BRACKETS']);
const PLACEHOLDER_PATTERN = /\[([A-Z][A-Z0-9_]{2,})\]/g;
const MIN_PROMPTS_PER_COLLECTION = 3;

test('every prompt names a known tool, category and difficulty, and its slug matches its file', () => {
  for (const { file, data } of prompts) {
    assert.equal(`${data.slug}.json`, file, `${file}: slug does not match the file name`);
    assert.ok(tools.has(data.tool), `${file}: unknown tool ${data.tool}`);
    assert.ok(categories.has(data.category), `${file}: unknown category ${data.category}`);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(data.difficulty), `${file}: bad difficulty`);
  }
});

test('every placeholder in a prompt is declared as a variable, and every variable is used', () => {
  for (const { file, data } of prompts) {
    const declared = new Set((data.variables ?? []).map((variable) => variable.name));
    const used = new Set([...data.promptText.matchAll(PLACEHOLDER_PATTERN)].map((match) => match[1]));
    for (const name of used) {
      if (ILLUSTRATIVE_PLACEHOLDERS.has(name)) continue;
      assert.ok(declared.has(name), `${file}: [${name}] appears in promptText but is not declared in variables`);
    }
    for (const name of declared) {
      assert.ok(used.has(name), `${file}: variable ${name} is declared but never appears in promptText`);
    }
  }
});

test('related guides point at guides or posts that exist', () => {
  for (const { file, data } of prompts) {
    if (!data.relatedGuide) continue;
    assert.ok(guideUrls.has(data.relatedGuide.url), `${file}: relatedGuide ${data.relatedGuide.url} does not exist`);
  }
});

test('every best-of collection matches enough prompts to be worth a page', () => {
  for (const page of readJson('src/data/seo/bestof-pages.json')) {
    const matched = getPromptsForBestOf(prompts, page.filter ?? {});
    assert.ok(
      matched.length >= MIN_PROMPTS_PER_COLLECTION,
      `/best/${page.slug}/ matches ${matched.length} prompt(s); needs at least ${MIN_PROMPTS_PER_COLLECTION}`,
    );
    for (const slug of page.filter?.promptSlugs ?? []) {
      assert.ok(prompts.some((prompt) => prompt.data.slug === slug), `/best/${page.slug}/ lists unknown prompt ${slug}`);
    }
  }
});

test('every tool-category page matches enough prompts to be worth a page', () => {
  for (const page of readJson('src/data/seo/tool-category-pages.json')) {
    const matched = prompts.filter((prompt) => prompt.data.tool === page.tool && prompt.data.category === page.category);
    assert.ok(
      matched.length >= MIN_PROMPTS_PER_COLLECTION,
      `/prompts/${page.tool}/${page.category}/ matches ${matched.length} prompt(s); needs at least ${MIN_PROMPTS_PER_COLLECTION}`,
    );
  }
});

// A locale goes public only once every one of its pilot pages is approved
// (isLocaleApproved in src/lib/localization.ts); from then on its roundup and prompt pages
// are dated from their own launch rather than from the English source.
const DATED_LOCALIZED_TYPES = new Set(['roundup', 'prompt']);
const publicLocalizedPages = () => fs.readdirSync(path.join(repoRoot, 'src/data/i18n'))
  .filter((name) => name !== 'en' && fs.existsSync(path.join(repoRoot, 'src/data/i18n', name, 'pilot-pages.json')))
  .flatMap((locale) => {
    const pages = Object.entries(readJson(`src/data/i18n/${locale}/pilot-pages.json`).pages);
    if (pages.length === 0 || !pages.every(([, page]) => page.reviewStatus === 'approved')) return [];
    return pages
      .filter(([, page]) => DATED_LOCALIZED_TYPES.has(page.type))
      .map(([sourcePath, page]) => ({ pagePath: `/${locale}${sourcePath}`, page }));
  });
const publicLocalizedPaths = () => publicLocalizedPages().map(({ pagePath }) => pagePath);

// A pilot page's translated text is everything but its bookkeeping, which changes (a
// fingerprint refresh, a review status) without a reader seeing anything different.
const NON_TEXT_FIELDS = new Set(['type', 'reviewStatus', 'sourceFingerprint', 'sourcePath', 'sourceSlug']);
const translatedTextFingerprint = (page) => crypto.createHash('sha256')
  .update(JSON.stringify(Object.entries(page)
    .filter(([key]) => !NON_TEXT_FIELDS.has(key))
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))))
  .digest('hex')
  .slice(0, 12);

// Listing pages and localized pages only get published/modified dates (and, for listings,
// Article schema) when they have a first-published date here, so a new page without one
// ships undated.
test('every listing page and public localized page has a first-published date', () => {
  const pageDates = readJson('src/data/seo/page-dates.json');
  const datedPaths = [
    ...readJson('src/data/seo/bestof-pages.json').map((page) => `/best/${page.slug}/`),
    ...readJson('src/data/seo/tool-category-pages.json').map((page) => `/prompts/${page.tool}/${page.category}/`),
    ...publicLocalizedPaths(),
  ];
  const today = new Date().toISOString().slice(0, 10);
  for (const pagePath of datedPaths) {
    const date = pageDates[pagePath];
    assert.match(date ?? '', /^\d{4}-\d{2}-\d{2}$/, `${pagePath} needs a YYYY-MM-DD date in src/data/seo/page-dates.json`);
    assert.ok(date <= today, `${pagePath} has a first-published date in the future: ${date}`);
  }
  const known = new Set(datedPaths);
  const orphans = Object.keys(pageDates).filter((pagePath) => !known.has(pagePath));
  assert.deepEqual(orphans, [], 'page-dates.json lists pages that are not public listing or localized pages');
});

// A localized page counts as modified on the last day its translated text changed. The
// fingerprint ties that date to the text, so an edit to a public translation fails here
// until lastEdited moves to the day of the edit.
test('every public localized page records when its translated text last changed', () => {
  const edits = readJson('src/data/seo/localized-text-edits.json');
  const pageDates = readJson('src/data/seo/page-dates.json');
  const editsFile = 'src/data/seo/localized-text-edits.json';
  const today = new Date().toISOString().slice(0, 10);
  const pages = publicLocalizedPages();
  for (const { pagePath, page } of pages) {
    const fingerprint = translatedTextFingerprint(page);
    const entry = edits[pagePath];
    assert.ok(entry, `${pagePath} needs an entry in ${editsFile}: { "lastEdited": "${pageDates[pagePath] ?? 'YYYY-MM-DD'}", "textFingerprint": "${fingerprint}" }`);
    assert.match(entry.lastEdited ?? '', /^\d{4}-\d{2}-\d{2}$/, `${pagePath}: lastEdited must be a YYYY-MM-DD date`);
    assert.ok(entry.lastEdited >= pageDates[pagePath], `${pagePath}: lastEdited ${entry.lastEdited} is before the page launched on ${pageDates[pagePath]}`);
    assert.ok(entry.lastEdited <= today, `${pagePath}: lastEdited ${entry.lastEdited} is in the future`);
    assert.equal(
      entry.textFingerprint,
      fingerprint,
      `${pagePath}: its translated text changed. In ${editsFile}, set lastEdited to the day of the edit and textFingerprint to "${fingerprint}"`,
    );
  }
  const known = new Set(pages.map(({ pagePath }) => pagePath));
  const orphans = Object.keys(edits).filter((pagePath) => !known.has(pagePath));
  assert.deepEqual(orphans, [], `${editsFile} lists pages that are not public localized pages`);
});

test('every localized pilot page translates a source that exists', () => {
  const roundups = new Set(readJson('src/data/seo/bestof-pages.json').map((page) => page.slug));
  const locales = fs.readdirSync(path.join(repoRoot, 'src/data/i18n'))
    .filter((name) => name !== 'en' && fs.existsSync(path.join(repoRoot, 'src/data/i18n', name, 'pilot-pages.json')));
  assert.ok(locales.length > 0, 'expected at least one localized locale');
  for (const locale of locales) {
    const pilot = readJson(`src/data/i18n/${locale}/pilot-pages.json`);
    assert.equal(pilot.locale, locale, `${locale}: pilot-pages.json declares a different locale`);
    assert.ok(fs.existsSync(path.join(repoRoot, 'src/data/i18n', locale, 'common.json')), `${locale}: common.json missing`);
    for (const [sourcePath, page] of Object.entries(pilot.pages)) {
      if (page.type === 'prompt') {
        assert.ok(prompts.some((prompt) => prompt.data.slug === page.sourceSlug), `${locale} ${sourcePath}: source prompt missing`);
      } else if (page.type === 'roundup') {
        assert.ok(roundups.has(page.sourceSlug), `${locale} ${sourcePath}: source collection missing`);
      }
    }
  }
});
