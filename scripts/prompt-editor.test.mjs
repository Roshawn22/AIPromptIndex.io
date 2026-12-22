import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

test('editor includes pre-hydration typing in preview, clipboard and reset', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  const origin = 'https://aipromptindex.io';
  let release;
  const scriptsReady = new Promise(resolve => { release = resolve; });
  await page.route('**/*', async route => {
    const { origin: host, pathname } = new URL(route.request().url());
    if (host !== origin) return route.abort();
    if (pathname.endsWith('.js')) await scriptsReady;
    return route.fulfill({ path: 'dist' + pathname + (pathname.endsWith('/') ? 'index.html' : '') });
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { document.body.dataset.copied = text; } },
    });
  });
  await page.goto(origin + '/prompts/interactive-quiz-creator/', { waitUntil: 'commit' });
  const field = page.locator('input[name="SUBJECT"]');
  try {
    await field.fill('Tidal pools');
  } finally {
    release();
  }
  const preview = page.locator('.prompt-box pre').first();
  await preview.filter({ hasText: 'Tidal pools' }).waitFor();
  await page.locator('input[name="QUESTION_COUNT"]').fill('6');
  assert.equal(await field.inputValue(), 'Tidal pools');
  assert.match(await preview.textContent(), /6-question quiz about Tidal pools/);
  await page.locator('[data-custom] button').click();
  assert.equal(await page.evaluate(() => document.body.dataset.copied), await preview.textContent());
  await page.getByRole('button', { name: 'Reset to defaults' }).click();
  assert.equal(await field.inputValue(), '');
  assert.match(await preview.textContent(), /\[SUBJECT\]/);
});
