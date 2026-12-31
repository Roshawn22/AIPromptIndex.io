import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

const origin = 'https://aipromptindex.io';
const storeId = 'fllepjkecegcojnodiinfckancijblmp';
const events = (page) =>
  page.evaluate(() => (window.dataLayer || []).filter((e) => e[0] === 'event').map((e) => e[1]));

async function setup(t, path, arm = 'offer', mobile = false) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: mobile ? 360 : 1366, height: 850 },
    userAgent: mobile ? 'Android Chrome/133.0 Mobile' : 'X11 Linux Chrome/133.0 Safari/537.36',
  });
  page.setDefaultTimeout(6500);
  await page.clock.setFixedTime(new Date('2026-12-24T00:00:00Z'));
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.origin !== origin) return route.abort();
    if (u.pathname === '/api/extension-status/') return route.fulfill({ json: { id: storeId } });
    if (u.pathname.startsWith('/api/')) return route.abort();
    const file = 'dist' + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : '');
    return route.fulfill({ path: file }).catch(() => route.abort());
  });
  await page.addInitScript((arm) => {
    window.dataLayer = [];
    Math.random = () => (arm === 'control' ? 0.1 : 0.9);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          if (window.fail) throw Error('denied');
          window.copied = text;
        },
      },
    });
    document.execCommand = () => false;
    window.addEventListener('click', (e) => {
      if (e.target.closest('a')) e.preventDefault();
    });
  }, arm);
  await page.goto(origin + path);
  if (path === '/')
    await page.locator('astro-island:has(.quick-start):not([ssr])').waitFor({ state: 'attached' });
  return page;
}

test('starter previews, task switching, successful copies and first-click attribution', async (t) => {
  const page = await setup(t, '/');
  const box = page.locator('.quick-start');
  const copy = box.locator('.actions-row .btn');
  const secret = 'Private example $& [TEAM]';
  await box.locator('textarea').fill('  ');
  assert.ok(!(await events(page)).includes('starter_edit_started'));
  await box.locator('textarea').fill(secret);
  await box.getByText('Plan a meeting').click();
  await box.getByLabel('Team', { exact: true }).fill('Research');
  await box.getByLabel('Decision').fill('Launch?');
  assert.match(await box.locator('p').innerText(), /Research to decide Launch\?/);
  await box.getByText('Edit a draft').click();
  assert.equal(await box.locator('textarea').inputValue(), secret);
  await page.evaluate(() => {
    window.fail = true;
  });
  await copy.click();
  await box.getByText('Select text').waitFor();
  await box.getByRole('status').filter({ hasText: 'Clipboard blocked' }).waitFor();
  assert.equal(await page.evaluate(() => getSelection().toString()), await box.locator('p').textContent());
  assert.ok(!(await events(page)).includes('starter_copied'));
  assert.equal((await events(page)).filter((x) => x.startsWith('post_copy')).length, 0);
  await page.evaluate(() => {
    window.fail = false;
  });
  await copy.click();
  await box.locator('[data-extension-placement="after-copy"]').waitFor();
  assert.equal(await page.evaluate(() => window.copied), await box.locator('p').textContent());
  assert.equal(await page.evaluate(() => window.copied.endsWith('Private example $& [TEAM]')), true);
  await box.locator('a[data-extension-placement]').click();
  await box.getByText('Dismiss').click();
  await box.getByText('Clear fields').click();
  await copy.click();
  assert.equal(await page.locator('.copy-offer').count(), 0);
  const result = await events(page);
  assert.equal(result.filter((name) => name === 'starter_copied').length, 2);
  for (const name of [
    'starter_visible',
    'starter_edit_started',
    'starter_copy_failed',
    'starter_customized_copy',
    'starter_template_copy',
    'post_copy_offer',
    'post_copy_offer_click',
  ]) {
    assert.equal(result.filter((x) => x === name).length, 1, name);
  }
  assert.ok(!(await page.evaluate(() => JSON.stringify(window.dataLayer).includes('Private example'))));
});

test('control retains existing links and counts first click once', async (t) => {
  const page = await setup(t, '/', 'control');
  await page.locator('.result .copy-action').first().click();
  await page.locator('.result .copied').first().waitFor();
  assert.equal(await page.locator('.copy-offer').count(), 0);
  await page.locator('.library-extension').click({ clickCount: 2 });
  assert.deepEqual(
    (await events(page)).filter((x) => x.startsWith('post_copy')),
    ['post_copy_control', 'post_copy_control_click'],
  );
});

test('mobile clipboard works without promotion or horizontal overflow', async (t) => {
  const page = await setup(t, '/', 'offer', true);
  await page.locator('.starter-fields textarea').fill('a'.repeat(500));
  await page.locator('.quick-start .actions-row .btn').click();
  await page.locator('.quick-start .copied').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(await page.locator('.copy-offer').count(), 0);
  assert.ok(!(await events(page)).some((x) => x.startsWith('post_copy')));
});

test('study clicks are recorded separately by resource', async (t) => {
  const page = await setup(t, '/research/prompt-fields/');
  for (const name of ['CSV', 'JSON', 'graphic', 'notebook']) {
    await page.locator('[data-study="' + name + '"]').click();
    assert.ok((await events(page)).includes('research_' + name.toLowerCase() + '_click'));
  }
  assert.match(
    await page.locator('meta[property="og:image"]').getAttribute('content'),
    /prompt-fields-2026-12-19.png$/,
  );
});

test('demo counts one start and only successful copies without recording answers', async (t) => {
  const page = await setup(t, '/extension/');
  await page.locator('#demo input').first().fill('Private sample');
  await page.locator('#demo .stages button').nth(1).click();
  await page.evaluate(() => {
    window.fail = true;
  });
  const button = page.locator('#demo .sample-actions button');
  await button.click();
  await page.evaluate(() => {
    window.fail = false;
  });
  await button.click();
  assert.deepEqual(
    (await events(page)).filter((x) => x.startsWith('extension_demo')),
    ['extension_demo_started', 'extension_demo_copied'],
  );
  assert.ok(!(await page.evaluate(() => JSON.stringify(window.dataLayer).includes('Private sample'))));
});

test('the first Chrome store click is counted separately from a demo visit', async (t) => {
  const page = await setup(t, '/prompts/interactive-quiz-creator/');
  await page.waitForSelector('astro-island:not([ssr]) .prompt-box');
  await page.locator('.prompt-box .btn').first().click();
  await page.locator('[data-extension-placement="after-copy"]').click();
  assert.ok((await events(page)).includes('post_copy_offer_click'));
  const status = process.env.PUBLIC_PROMPT_EXTENSION_ID && page.waitForResponse(origin + '/api/extension-status/');
  await page.goto(origin + '/extension/#demo');
  await (await status)?.finished();
  const link = page.locator('[data-extension-placement="extension-page"]');
  if (!process.env.PUBLIC_PROMPT_EXTENSION_ID && !(await link.count())) {
    t.skip('Preview build without a public Chrome listing');
    return;
  }
  await link.waitFor();
  assert.equal(await link.getAttribute('href'), 'https://chromewebstore.google.com/detail/' + storeId);
  const workflowStore = page.getByRole('link', { name: 'View on Chrome Web Store' });
  assert.equal(await workflowStore.getAttribute('href'), 'https://chromewebstore.google.com/detail/' + storeId);
  await link.click({ clickCount: 2 });
  const result = await events(page);
  assert.equal(result.filter((x) => x === 'post_copy_offer_store').length, 1);
  assert.equal(result.filter((x) => x === 'extension_store_click').length, 2);
  assert.equal(result.filter((x) => x === 'post_copy_offer_click').length, 0);
});

test('blocked storage and the end of the trial leave copy usable', async (t) => {
  const page = await setup(t, '/');
  await page.evaluate(() => {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw Error('blocked');
      },
    });
  });
  await page.locator('.quick-start .actions-row .btn').click();
  await page.locator('.quick-start .copied').waitFor();
  await page.clock.setFixedTime(new Date('2027-01-22T08:00:00Z'));
  await page.reload();
  await page.waitForSelector('astro-island:not([ssr]) .quick-start');
  await page.locator('.quick-start .actions-row .btn').click();
  await page.locator('.quick-start .copied').waitFor();
  assert.ok(!(await events(page)).some((x) => x.startsWith('post_copy')));
  assert.equal(await page.locator('.copy-offer').count(), 0);
});

test('guide actions and multiline copies record only the relevant tool', async (t) => {
  const page = await setup(t, '/guides/remove-ai-slop-from-writing/', 'control', true);
  for (const tool of ['detector', 'remover']) {
    await page.locator('a[href="/prompts/ai-slop-' + tool + '/"]').first().click();
    assert.equal((await events(page)).filter(x => x === 'slop_guide_' + tool + '_click').length, 1);
  }
  for (const tool of ['detector', 'remover']) {
    await page.goto(origin + '/prompts/ai-slop-' + tool + '/');
    await page.locator('astro-island:has(.parameters):not([ssr])').waitFor({ state: 'attached' });
    const draft = 'Private sentence.\n\nSecond paragraph.';
    await page.locator('.parameters textarea').fill(draft);
    await page.locator('[data-custom] button').click();
    assert.ok((await page.evaluate(() => window.copied)).includes(draft));
    assert.deepEqual((await events(page)).filter(x => x.startsWith('slop_')), ['slop_' + tool + '_copy']);
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.dataLayer).includes('Private sentence'))));
  }
});

test('demo completion requires successful copies in order with unchanged fields', async t => {
  const page = await setup(t, '/extension/');
  const button = page.locator('#demo .sample-actions button');
  async function visit(...steps) {
    for (const i of steps) {
      await page.locator('#demo .stages button').nth(i).click();
      await button.click();
    }
  }
  const completions = async () => (await events(page)).filter(n => n === 'extension_demo_completed').length;
  await visit(2, 1, 0);
  await page.locator('#demo input').first().fill('Private new topic');
  await visit(1, 2);
  await page.evaluate(() => { window.fail = true; });
  await visit(0);
  await page.evaluate(() => { window.fail = false; });
  await visit(1, 2);
  assert.equal(await completions(), 0);
  await visit(0, 1, 2, 0, 1, 2);
  assert.equal(await completions(), 1);
  assert.ok(!(await page.evaluate(() => JSON.stringify(window.dataLayer).includes('Private new topic'))));
});

test('new collections have working copy examples and editable destinations on mobile', async t => {
  const page = await setup(t, '/best/image-generation-prompts/', 'control', true);
  for (const slug of ['image-generation-prompts', 'chatgpt-seo-prompts', 'chatgpt-marketing-prompts', 'chatgpt-prompt-examples']) {
    await page.goto(origin + '/best/' + slug + '/');
    const sections = page.locator('.lesson details');
    assert.equal(await sections.count(), 2);
    for (let i = 0; i < 2; i++) {
      const section = sections.nth(i);
      if (i) await section.locator('summary').click();
      await section.locator('astro-island:not([ssr]) button').click();
      assert.equal(await page.evaluate(() => window.copied), await section.locator('pre').textContent());
      assert.match(await section.locator('a').getAttribute('href'), /^\/prompts\/.+\/$/);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.goto(origin + '/prompts/logo-concept-generator/');
  const sample = page.locator('.draft-guide button').filter({ hasText: 'Try the bike shop brief' });
  await page.locator('astro-island:has(.parameters):not([ssr])').waitFor({ state: 'attached' });
  await sample.click();
  assert.ok(await sample.isDisabled());
  await page.locator('[data-custom] button').click();
  assert.match(await page.evaluate(() => window.copied), /Spoke Works/);
  assert.doesNotMatch(await page.evaluate(() => window.copied), /\[[A-Z_]+\]/);
});

test('teaching kit groups labels, counts distinct pairs and resets on mobile', async t => {
  const page = await setup(t, '/research/prompt-overlap/', 'control', true);
  const kit = page.locator('#teaching-kit');
  const boxes = kit.locator('input');
  const check = async (templates, pairs) => {
    assert.equal(await kit.locator('[data-templates]').textContent(), String(templates));
    assert.equal(await kit.locator('[data-pairs]').textContent(), String(pairs));
    assert.equal(await kit.locator('[data-label]:visible').count(), templates);
  };
  await check(10,640);
  await boxes.nth(0).check();
  await check(16,695);
  await boxes.nth(1).check();
  await check(17,710);
  await boxes.nth(2).check();
  await check(18,725);
  await kit.getByRole('button', { name: 'Reset to exact matches' }).click();
  await check(10,640);
  assert.equal(await kit.locator('[download]').count(),6);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('starter copy fits the initial phone screen with and without return links', async t => {
  const page = await setup(t, '/', 'control', true);
  for (const width of [360, 390, 414]) {
    await page.setViewportSize({width, height:800});
    for (const returning of [false,true]) {
      await page.evaluate(show => {
        for (const key of ['aipi:recent:v1','aipi:saved:v1']) {
          if (show) localStorage.setItem(key, JSON.stringify(['ai-slop-remover']));
          else localStorage.removeItem(key);
        }
        window.dispatchEvent(new Event('aipi:library-change'));
      }, returning);
      await page.locator('.return-links').waitFor({state: returning ? 'visible' : 'hidden'});
      await page.evaluate(() => document.fonts.ready);
      const button = await page.locator('.quick-start .actions-row .btn').boundingBox();
      assert.ok(button && button.y + button.height <= 800, String(width));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
});

test('the lighting exercise copies the original prompt and serves an accessible comparison', async t => {
  const page = await setup(t, '/best/image-generation-prompts/#lighting', 'control', true);
  const exercise = page.locator('#lighting');
  const img = exercise.locator('img');
  await img.scrollIntoViewIfNeeded();
  await img.evaluate(el => el.decode());
  assert.match(await img.getAttribute('alt'), /shadow/);
  await exercise.locator('summary').click();
  await exercise.locator('astro-island:not([ssr]) button').click();
  assert.equal(await page.evaluate(() => window.copied), await exercise.locator('pre').textContent());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('the three workflow links lead to the right Chrome examples', async t => {
  const page = await setup(t, '/extension/', 'control', true);
  for (const [slug, hash] of [['meeting-notes-summarizer','meetings'],['flashcard-generator','study'],['blog-post-outline-generator','demo']]) {
    await page.goto(origin + '/prompts/' + slug + '/');
    const href = await page.locator('[data-extension-placement="prompt-detail"]').getAttribute('href');
    assert.equal(href, '/extension/#' + hash);
    await page.goto(origin + href);
    await page.locator('#' + hash).waitFor();
    if (hash !== 'demo') assert.equal(await page.locator('#'+hash+' a').getAttribute('href'), '/prompt-builder/?prompt='+slug);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});
