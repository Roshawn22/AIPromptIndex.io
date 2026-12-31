import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';
import { chromium } from 'playwright';
import { workflows } from '../extension/workflows.js';

const zip = unzipSync(await readFile('output/ai-prompt-index.zip'));
const catalog = JSON.parse(strFromU8(zip['catalog.json']));
const manifest = JSON.parse(strFromU8(zip['manifest.json']));
const site = JSON.parse(await readFile('dist/catalog.json', 'utf8'));
const oldId = 'ibdoedfejahgdchlhfhglhddenoomcno';

test('standalone package contains only public prompts, code, and icons', () => {
  assert.equal(manifest.name, 'AI Prompt Index');
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions.sort(), ['activeTab', 'sidePanel', 'storage']);
  assert.deepEqual(manifest.host_permissions, ['https://quick-wolf-789.convex.site/*']);
  assert.deepEqual(Object.keys(zip).sort(), [
    'manifest.json', 'background.js', 'panel.html', 'panel.css', 'panel.js', 'pro.js', 'workflows.js',
    'catalog.json', ...Object.values(manifest.icons),
  ].sort());
  for (const [name, blob] of Object.entries(zip)) {
    if (!name.endsWith('.png')) assert.doesNotMatch(strFromU8(blob), /aitoolindex\.io|ibdoedfejahgdchlhfhglhddenoomcno/);
  }
  assert.equal(catalog.length, site.counts.prompts);
  assert.equal(new Set(catalog.map(p => p.slug)).size, catalog.length);
  for (const p of catalog) {
    const original = site.prompts.find(entry => entry.slug === p.slug);
    assert.equal(p.promptText, original.promptText);
    assert.deepEqual(p.variables, original.variables);
    for (const v of p.variables) assert.ok(p.promptText.includes(v.placeholder), p.slug);
  }
});

test('Chrome loads the ZIP contents and runs the panel offline', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'aiprompt-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const [name, blob] of Object.entries(zip)) await writeFile(join(dir, name), blob);
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: ['--disable-extensions-except=' + dir, '--load-extension=' + dir],
    viewport: { width: 320, height: 700 },
  });
  t.after(() => context.close());
  context.setDefaultTimeout(6000);
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  assert.notEqual(new URL(worker.url()).hostname, oldId);
  assert.equal(await worker.evaluate(() => chrome.action.onClicked.hasListeners()), true);
  const options = await worker.evaluate(() => chrome.sidePanel.getOptions({}));
  assert.equal(options.enabled, true);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.setOffline(true);
  await page.goto(new URL(options.path, worker.url()).href);
  await page.locator('.row').first().waitFor();
  assert.equal(await page.locator('.row').count(), catalog.length);
  await page.locator('#help').click();
  assert.ok(await page.locator('#instructions').isVisible());
  await page.locator('#help').click();
  await page.locator('#tool').selectOption('Claude');
  await page.locator('#category').selectOption('Writing');
  assert.equal(await page.locator('.row').count(), catalog.filter(p => p.toolName === 'Claude' && p.categoryName === 'Writing').length);
  await page.locator('#search').fill('no-such-xyz');
  assert.equal(await page.locator('.row').count(), 0);
  await page.locator('#clear').click();
  await page.locator('#search').fill('outline blog');
  const blog = page.locator('[data-slug="blog-post-outline-generator"]');
  await blog.click();
  await page.locator('#save').click();
  await page.waitForSelector('#save[aria-pressed=true]');
  await page.locator('[name=WORD_COUNT]').fill('800');
  await page.locator('[name=TOPIC]').fill('gardening $& <b>🌱</b>');
  await page.locator('[name=AUDIENCE]').fill('new gardeners');
  const preview = page.locator('#preview');
  assert.equal(await preview.locator('b').count(), 0);
  assert.equal(await page.locator('#copy').textContent(), 'Copy prompt');
  await page.locator('#copy').click();
  await page.locator('#next').waitFor();
  await context.grantPermissions(['clipboard-read']);
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await preview.textContent());
  await page.locator('#next').click();
  assert.match(await preview.textContent(), /800-word post about gardening \$& <b>🌱<\/b> for new gardeners/);
  await page.locator('#stages button').last().click();
  assert.match(await preview.textContent(), /Review the draft/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.locator('#stages button').first().click();
  await page.locator('#reset').click();
  assert.match(await preview.textContent(), /\[TOPIC\]/);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.locator('#copy').click();
  assert.equal(await page.evaluate(() => getSelection().toString()), await preview.textContent());
  await page.reload();
  await page.locator('.row').first().waitFor();
  await page.locator('[data-view=saved]').click();
  assert.equal(await page.locator('.row').count(), 1);
  assert.deepEqual(await worker.evaluate(() => chrome.storage.local.get()), { 'saved-blog-post-outline-generator': true });
  await page.locator('.star').click();
  await page.waitForSelector('.row', { state: 'detached' });
  await page.locator('[data-view=flows]').click();
  assert.equal(await page.locator('.row').count(), 3);
  await page.locator('[data-slug=flashcard-generator]').click();
  assert.match(await preview.textContent(), /\[X\].*\[Y\]/);
  await page.locator('#back').click();
  await page.locator('[data-slug=meeting-notes-summarizer]').click();
  await page.locator('[name=PARTICIPANTS]').fill('Ari and Sam');
  await page.locator('#stages button').last().click();
  assert.match(await preview.textContent(), /Ari and Sam/);
  await page.locator('#back').click();
  await page.locator('[data-view=all]').click();
  await page.evaluate(async () => chrome.storage.session.set({ ['tool-' + (await chrome.windows.getCurrent()).id]: 'Gemini' }));
  await page.locator('#suggestion').click();
  assert.equal(await page.locator('#tool').inputValue(), 'Gemini');
  await page.locator('#try-example').press('Enter');
  assert.match(await preview.textContent(), /600-word article about growing herbs on a balcony/);
  await page.locator('#help').click();
  assert.ok(await page.locator('#replay-example').isHidden());
  await page.locator('#help').click();
  for (const step of ['Draft', 'Review']) {
    await page.locator('#copy').click();
    await page.locator('#next').waitFor();
    assert.match(await page.locator('#next').innerText(), new RegExp(step));
    await page.locator('#next').click();
    assert.match(await preview.textContent(), /first-time gardeners/);
  }
  assert.ok(await page.locator('#start-own').isHidden());
  await page.locator('#copy').click();
  await page.locator('#start-own').waitFor();
  assert.match(await page.locator('#status').innerText(), /Paste it in the same chat/);
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await preview.textContent());
  assert.ok(await page.locator('#next').isHidden());
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.locator('#start-own').press('Enter');
  assert.match(await preview.textContent(), /\[TOPIC\]/);
  assert.ok(await page.locator('#start-own').isHidden());
  assert.equal(await page.evaluate(() => document.activeElement.name), 'WORD_COUNT');
  assert.deepEqual(await page.locator('#fields textarea').evaluateAll(fields => fields.map(f => f.value)), ['', '', '']);
  await page.locator('#back').click();
  await page.reload();
  await page.locator('.row').first().waitFor();
  assert.equal(await page.locator('#welcome').isVisible(), false);
  assert.deepEqual(await worker.evaluate(() => chrome.storage.local.get()), { 'intro-v1': true });
  // A separate first run that skips the tutorial must still allow replay without data loss.
  await worker.evaluate(() => chrome.storage.local.remove('intro-v1'));
  await page.reload();
  await page.locator('#skip-example').press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'search');
  await page.reload();
  await page.locator('.row').first().waitFor();
  await page.locator('#help').click();
  await page.locator('#replay-example').waitFor();
  assert.ok(await page.locator('#welcome').isHidden());
  await page.locator('#pro-button').click();
  assert.ok(await page.locator('#replay-example').isHidden());
  await page.locator('#pro-button').click();
  await page.locator('#replay-example').press('Enter');
  assert.ok(await page.locator('#instructions').isHidden());
  assert.match(await preview.textContent(), /600-word article/);
  await page.locator('#stages button').last().click();
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: () => new Promise(resolve => { window.finishCopy = resolve; }) },
  }));
  await page.locator('#copy').click();
  await page.locator('#stages button').first().click();
  await page.evaluate(() => window.finishCopy());
  assert.equal(await page.locator('#status').innerText(), '');
  assert.ok(await page.locator('#start-own').isHidden());
  await page.locator('#stages button').last().click();
  await page.evaluate(() => delete navigator.clipboard);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.locator('#copy').click();
  assert.match(await page.locator('#status').innerText(), /manually/);
  assert.ok(await page.locator('#start-own').isHidden());
  await page.locator('#back').click();
  assert.deepEqual(await worker.evaluate(() => chrome.storage.local.get()), { 'intro-v1': true });
  const windowId = await page.evaluate(async () => (await chrome.windows.getCurrent()).id);
  await page.evaluate(id => chrome.sidePanel.open({ windowId: id }), windowId);
  await page.waitForFunction(async () => {
    const panels = await chrome.runtime.getContexts({ contextTypes: ['SIDE_PANEL'] });
    return panels.some(panel => panel.documentUrl === location.href);
  });
  assert.deepEqual(errors, []);
});

async function website(t, javaScriptEnabled = true) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext({ javaScriptEnabled, permissions: ['clipboard-read', 'clipboard-write'] });
  context.setDefaultTimeout(6000);
  const origin = 'http://127.0.0.1:4321';
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    // Exercise the preview state even when the build has a public store ID.
    if (url.pathname === '/api/extension-status/') return route.fulfill({ json: { id: null } });
    return route.fulfill({ path: 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '') });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  return { origin, page };
}

for (const javaScriptEnabled of [false, true]) {
  const mode = javaScriptEnabled ? 'script downloads fail' : 'JavaScript is disabled';
  test(`mobile navigation and the full sample remain readable when ${mode}`, async t => {
    const { origin, page } = await website(t, javaScriptEnabled);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.route('**/*.js', route => route.abort());
    const template = catalog.find(p => p.slug === 'blog-post-outline-generator').promptText;
    for (const path of ['/', '/extension/']) {
      await page.goto(origin + path);
      // Astro can inline the menu handler even when external JS fails.
      const menu = page.locator('.menu-toggle');
      if (await menu.isVisible()) await menu.click();
      assert.ok(await page.locator('#main-links a[href="/prompts/"]').isVisible());
      assert.ok(await page.locator('header a[href="/submit/"]').isVisible());
      assert.equal(await page.locator('.prompt-sample :is(button, input):visible').count(), 0);
      const prompt = page.locator('.prompt-sample [data-prompt]');
      assert.equal(await prompt.textContent(), template);
      assert.ok(await prompt.evaluate(el => el.clientHeight > 0 && el.scrollHeight <= el.clientHeight + 1));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375);
    }
  });
}

test('the homepage and Chrome demo fill and copy the exact packaged workflow', async t => {
  const { origin, page } = await website(t);
  const slug = 'blog-post-outline-generator';
  const templates = [catalog.find(p => p.slug === slug).promptText, ...workflows[slug].prompts];
  const values = { TOPIC: 'garden $& <b>🌱</b>', AUDIENCE: 'new writers', WORD_COUNT: '750' };
  await page.goto(origin);
  for (const path of ['/', '/extension/']) {
    assert.equal(new URL(page.url()).pathname, path);
    assert.equal(await page.locator('a[href*="' + oldId + '"]').count(), 0);
    const sample = page.locator('.prompt-sample');
    const output = sample.locator('[data-prompt]');
    await sample.locator('[data-field=TOPIC]').waitFor();
    if (path === '/extension/') {
      await page.getByText('Try interactive demo').click();
      await page.waitForFunction(() => document.activeElement.dataset.field === 'TOPIC');
      await page.getByText('Show full prompt').click();
      assert.equal(await output.evaluate(el => el.scrollHeight <= el.clientHeight + 1), true);
      await page.getByText('Show less').click();
    }
    for (const [name, value] of Object.entries(values)) {
      await sample.locator('[data-field=' + name + ']').fill(value);
    }
    for (const [i, template] of templates.entries()) {
      await sample.locator('.stages button').nth(i).press('Enter');
      const expected = template.replace(/\[([A-Z_]+)\]/g, (_, name) => values[name]);
      assert.equal(await output.textContent(), expected);
      assert.equal(await output.locator('b').count(), 0);
      await sample.getByRole('button', { name: 'Copy prompt' }).press('Enter');
      await sample.getByText('Copied', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    }
    await sample.locator('[data-field=TOPIC]').fill(' ');
    assert.match(await output.textContent(), /\[TOPIC\]/);
    assert.ok(await sample.getByText('Copy template').isVisible());
    await sample.getByRole('button', { name: 'Reset example' }).click();
    assert.match(await output.textContent(), /800-word article about balcony gardening/);
    if (path === '/') {
      await page.locator('[data-extension-placement=home-setup]').click();
    }
  }
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.locator('.sample-actions button').click();
  await page.getByText('Copy the selected text manually.').waitFor();
  assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('[data-prompt]').textContent());
});

test('Chrome discovery, screenshots, help and phone layout', async t => {
  const { origin, page } = await website(t);
  await page.goto(origin);
  for (const width of [1180, 1280, 1320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.locator('.extension-nav').innerText(), 'Chrome Extension');
    assert.ok((await page.locator('.mast .nav').boundingBox()).height < 35);
    assert.ok((await page.locator('[data-extension-placement=library-search]').boundingBox()).y < 400);
  }
  await page.locator('[data-extension-placement=library-search]').click();
  await page.locator('.stages button').first().waitFor();
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://aipromptindex.io/extension/');
  assert.equal(await page.locator('.availability').innerText(), 'Free without an account.');
  if (process.env.PUBLIC_PROMPT_EXTENSION_ID) await page.getByText('Store link unavailable').first().waitFor();
  assert.equal(await page.getByText(/Add to Chrome/).count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok((await page.locator('.stages').boundingBox()).y < 800);
  await page.getByText('Screenshots', { exact: true }).click();
  for (const view of ['saved', 'workflows', 'pro', 'library']) {
    const choice = page.locator('.choices').getByRole('button', { name: new RegExp('^' + view + '$', 'i') });
    await choice.press('Enter');
    assert.equal(await choice.getAttribute('aria-pressed'), 'true');
    const image = page.locator('#panel-view img:visible');
    await image.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#panel-view img:not([hidden])')?.naturalWidth > 0);
    await image.evaluate(img => img.decode());
    assert.equal(await image.getAttribute('src'), '/images/extension/' + view + '.png');
    assert.equal(await page.locator('.caption:visible').count(), 1);
  }
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByText('Get help', { exact: true }).click();
  await page.locator('#help summary').first().click();
  assert.ok(await page.locator('#help details[open] p').isVisible());
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.goto(origin + '/prompt-builder/');
  await page.locator('[data-extension-placement=prompt-builder]').waitFor();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('header .extension-nav').click();
  assert.equal(page.url(), origin + '/extension/');
});
