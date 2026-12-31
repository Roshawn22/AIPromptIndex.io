import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = 'https://aipromptindex.io';
const api = 'https://indexednewsletter.com/api/subscribe';
const address = 'test+indexed@example.invalid';
const headers = JSON.parse(await readFile('vercel.json', 'utf8')).headers
  .flatMap(entry => entry.headers).find(header => header.key === 'Content-Security-Policy');

test('Indexed inline form, retry, pending confirmation and accessible hosted fallback', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  let outcome = 'active';
  const posts = [];
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === origin + '/api/extension-status/') return route.fulfill({ json: { id: null } });
    if (url.origin === origin) {
      const path = 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
      return route.fulfill({ path, headers: { 'Content-Security-Policy': headers.value } });
    }
    if (url.href !== api) return route.abort();
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const payload = request.postDataJSON();
    posts.push(payload);
    assert.equal(request.method(), 'POST');
    assert.equal(payload.email, address);
    assert.equal(payload.acquisitionSource, 'aipromptindex');
    assert.equal(payload.utm_source, 'aipromptindex');
    assert.ok(!payload.referrer.includes('?'));
    if (outcome === 'offline') return route.abort();
    if (outcome === 'existing') return route.fulfill({ status: 409, headers: cors, json: { error: 'manage_subscription' } });
    if (outcome === 'limited') return route.fulfill({ status: 429, headers: cors, json: {} });
    return route.fulfill({ status: outcome === 'needs_approval' ? 202 : 200, headers: cors, json: { ok: true, status: outcome } });
  });
  await page.addInitScript(() => {
    window.testEvents = [];
    window.gtag = (...args) => window.testEvents.push(args);
  });

  for (const path of ['/', '/guides/', '/prompts/react-component-generator/']) {
    await page.goto(origin + path + '?utm_source=other&secret=never-forward', { waitUntil: 'domcontentloaded' });
    const box = page.locator('[data-indexed-signup]');
    const email = box.getByRole('textbox');
    const join = box.getByRole('button');
    const status = box.getByRole('status');
    await email.waitFor();
    const link = new URL(await box.getByRole('link').getAttribute('href'));
    assert.equal(link.hostname, 'newsletter.indexednewsletter.com');
    assert.equal(link.searchParams.get('modal'), 'signup');
    assert.equal(link.searchParams.get('utm_source'), 'aipromptindex');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await box.scrollIntoViewIfNeeded();
      assert.ok(await box.evaluate(element => element.scrollWidth <= element.clientWidth + 1));
      assert.ok((await join.boundingBox()).height >= 44);
      if (process.env.NEWSLETTER_SHOTS && path === '/' && [390, 1440].includes(width)) {
        await box.locator('..').screenshot({ path: 'output/newsletter-' + width + '.png' });
      }
    }
    const count = posts.length;
    await email.fill('invalid');
    await join.click();
    assert.equal(posts.length, count);
    await email.fill(address);
    for (outcome of ['limited', 'offline', 'inactive']) {
      await join.click();
      await status.getByText(outcome === 'limited' ? /wait a minute/ : /couldn’t confirm/).waitFor();
      assert.equal(await email.inputValue(), address);
      await box.getByRole('link').waitFor();
    }
    outcome = 'existing';
    await join.click();
    await status.getByText(/subscription settings/).waitFor();
    assert.ok(await box.getByRole('link').isVisible());
    outcome = path === '/' ? 'active' : path === '/guides/' ? 'needs_approval' : 'pending';
    await email.press('Enter');
    await status.getByText(outcome === 'active' ? /subscribed/ : outcome === 'needs_approval' ? /awaiting review/ : /confirm your Indexed/).waitFor();
    assert.equal(await email.isVisible(), false);
    assert.equal(posts.length, count + 5);
    assert.equal(posts.at(-1).utm_content, path === '/' ? 'standard' : 'compact');
    assert.equal(posts.at(-1).referrer, origin + path);
    const events = await page.evaluate(() => window.testEvents);
    assert.ok(events.some(([, type]) => type === (outcome === 'active' ? 'newsletter_signup_success' : 'newsletter_signup_pending')));
    assert.ok(!JSON.stringify(events).includes(address));
    assert.ok(!page.url().includes(address));
  }
  const fallback = await browser.newPage({ javaScriptEnabled: false });
  await fallback.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ path: 'dist/index.html' }) : route.abort());
  await fallback.goto(origin);
  await fallback.locator('[data-indexed-signup] a').waitFor();
  assert.equal(await fallback.locator('[data-indexed-signup] form').isVisible(), false);
});
