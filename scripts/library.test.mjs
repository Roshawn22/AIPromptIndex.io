import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const site = 'https://aipromptindex.io';
const detail = '/prompts/ai-slop-remover/';
const library = '/prompts/';
const events = (page) =>
  page.evaluate(() => window.dataLayer.filter((e) => e[0] === 'event').map((e) => e[1]));

async function setup(t, blocked = false) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  context.setDefaultTimeout(9000);
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== site || route.request().method() !== 'GET') return route.abort();
    if (url.pathname === '/api/extension-status/') return route.fulfill({ json: {} });
    if (url.pathname.startsWith('/api/')) return route.abort();
    return route.fulfill({
      path: 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''),
    });
  });
  await context.addInitScript((blocked) => {
    window.dataLayer = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          if (window.denyCopy) throw Error('denied');
          window.clip = text;
        },
      },
    });
    document.execCommand = () => false;
    window.addEventListener('click', (e) => {
      if (e.target.closest('a[data-share-platform]')) e.preventDefault();
    });
    if (blocked)
      for (const key of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(window, key, {
          get() {
            throw Error('storage disabled');
          },
        });
      }
  }, blocked);
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (e) => errors.push(e.message)));
  t.after(() => assert.deepEqual(errors, []));
  return context.newPage();
}

test('guest bookmarks persist across reload and update other tabs on removal', async (t) => {
  const page = await setup(t);
  await page.goto(site + detail);
  const save = page.locator('.detail-head .save');
  await save.click();
  await page.waitForSelector('.detail-head .save[aria-pressed=true]');
  assert.equal((await events(page)).filter((e) => e === 'prompt_saved').length, 1);
  assert.ok((await events(page)).includes('guest_prompt_saved'));
  await page.reload();
  await page.waitForSelector('.detail-head .save[aria-pressed=true]');
  const tab = await page.context().newPage();
  await tab.goto(site + library + '?saved=1');
  await tab.waitForSelector('.personal-library [data-saved-only][aria-pressed=true]');
  await tab.locator('.result .save[aria-pressed=true]').first().waitFor();
  assert.deepEqual(await tab.locator('.result .title').allTextContents(), ['AI Slop Remover']);
  await tab.locator('.result .save').click();
  await tab.getByText('No saved prompts').waitFor();
  assert.ok((await events(tab)).includes('prompt_unsaved'));
  await page.waitForSelector('.detail-head .save[aria-pressed=false]');
});

test('recents include previews and detail pages, deduplicate, sort, pause and clear', async (t) => {
  const page = await setup(t);
  await page.goto(site + detail);
  await page.waitForFunction(() => localStorage.getItem('aipi:recent:v1'));
  await page.goto(site + library);
  await page.waitForSelector('.personal-library');
  await page.waitForSelector('astro-island:not([ssr]) .personal-library');
  const first = page.locator('.result .title').filter({ hasNotText: 'AI Slop Remover' }).first();
  const expected = await first.textContent();
  await first.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: /^Recent / }).click();
  assert.deepEqual(await page.locator('.result .title').allTextContents(), [
    expected,
    'AI Slop Remover',
  ]);
  await page.goto(site + detail);
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem('aipi:recent:v1'))[0] === 'ai-slop-remover',
  );
  await page.goto(site + library + '?recent=1');
  await page.getByText('Pause history').click();
  assert.deepEqual(await page.locator('.result .title').allTextContents(), [
    'AI Slop Remover',
    expected,
  ]);
  await page.getByText('Clear history').click();
  await page.goto(site + detail);
  await page.waitForSelector('astro-island:not([ssr]) .prompt-box');
  assert.equal(await page.evaluate(() => localStorage.getItem('aipi:recent:v1')), null);
  await page.goto(site + library + '?recent=1');
  await page.getByText('Resume history').click();
  await page.getByText('Pause history').waitFor();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'width ' + width,
    );
  }
});

test('remover preserves draft paragraphs, share events distinguish clicks and successful clipboard writes', async (t) => {
  const page = await setup(t);
  await page.goto(site + detail);
  await page.waitForSelector('astro-island:not([ssr]) .prompt-box');
  await page.getByText('Try a sample draft').click();
  const draft = page.locator('textarea[name=DRAFT]');
  assert.match(await draft.inputValue(), /May 3[^\n]+\n\n/);
  const text = 'Private note $& [DRAFT]\n\nSecond paragraph';
  await draft.fill(text);
  await page.locator('.prompt-box .btn').first().click();
  assert.ok(await page.evaluate((text) => window.clip.includes(text), text));
  assert.equal(
    await page.evaluate(() => window.clip),
    await page.locator('.prompt-box pre').first().textContent(),
  );
  assert.ok(
    !(await page.evaluate(() =>
      JSON.stringify([localStorage, sessionStorage, window.dataLayer]).includes('Private note'),
    )),
  );
  await page.evaluate(() => {
    window.denyCopy = true;
  });
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  assert.ok(!(await events(page)).includes('prompt_shared'));
  await page.evaluate(() => {
    window.denyCopy = false;
  });
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  assert.equal(await page.evaluate(() => window.clip), site + detail);
  await page.locator('[data-share-platform=x]').click();
  assert.deepEqual(
    (await events(page)).filter((e) =>
      ['prompt_shared', 'prompt_link_copied', 'prompt_social_clicked'].includes(e),
    ),
    ['prompt_link_copied', 'prompt_shared', 'prompt_social_clicked', 'prompt_shared'],
  );
});

test('storage failure leaves copy usable and never records a successful save', async (t) => {
  const page = await setup(t, true);
  await page.goto(site + detail);
  await page.locator('.detail-head .save').click();
  await page.getByText(/Couldn’t save/).waitFor();
  await page.locator('.prompt-box .btn').first().click();
  assert.ok((await events(page)).includes('prompt_copied'));
  assert.ok(!(await events(page)).includes('prompt_saved'));
});

test('the homepage preview can save a template without interrupting the copy experiment', async (t) => {
  const page = await setup(t);
  await page.goto(site + '/');
  await page.waitForSelector('astro-island:not([ssr]) .quick-start');
  await page.locator('.result .title').first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('.save').click();
  await dialog.locator('.save[aria-pressed=true]').waitFor();
  assert.ok(!(await events(page)).some((e) => e.startsWith('post_copy_')));
  await dialog.getByRole('button', { name: /Copy Prompt/ }).click();
  await dialog.locator('.copied').waitFor();
  assert.ok((await events(page)).includes('prompt_copied'));
});

test('library openings and successful row and preview copies are scoped to their view', async t => {
  const page = await setup(t);
  await page.goto(site + detail);
  await page.locator('.detail-head .save').click();
  await page.waitForSelector('.detail-head .save[aria-pressed=true]');
  await page.goto(site + library + '?saved=1');
  const result = page.locator('.result').first();
  await page.locator('.personal-library [data-saved-only][aria-pressed=true]').waitFor();
  await result.locator('.copy-action').click();
  await page.getByRole('button', { name: /^Recent / }).click();
  await result.locator('.title').click();
  const copy = page.getByRole('dialog').locator('.dialog-foot .btn');
  await page.evaluate(() => { window.denyCopy = true; });
  await copy.click();
  assert.ok(!(await events(page)).includes('recent_library_copied'));
  await page.evaluate(() => { window.denyCopy = false; });
  await copy.click();
  assert.deepEqual((await events(page)).filter(name => name.includes('_library_')), [
    'saved_library_opened', 'saved_library_copied', 'recent_library_opened', 'recent_library_copied',
  ]);
  const extras = await page.evaluate(() => window.dataLayer.filter(e => e[0] === 'event' && e[1].includes('_library_')).map(e => Object.keys(e[2])));
  for (const row of extras) assert.deepEqual(row.sort(), ['localization_pilot','site_locale']);
});
