import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';
import { convexTest } from 'convex-test';
import schema from '../convex/schema.ts';
import { api } from '../convex/_generated/api.js';
import { extensionStoreUrl } from '../src/lib/extension.ts';

import extensionStatus from '../api/extension-status.js';

const listing = 'fllepjkecegcojnodiinfckancijblmp';
test('Install and checkout require a public AI Prompt Index listing, not an empty HTTP 200 page', async t => {
  const url = 'https://chromewebstore.google.com/detail/ai-prompt-index/' + listing;
  const title = '<title>AI Prompt Index - Chrome Web Store</title>';
  const success = { ok: true, url, text: async () => title };
  const previous = process.env.PUBLIC_PROMPT_EXTENSION_ID;
  t.after(() => {
    if (previous === undefined) delete process.env.PUBLIC_PROMPT_EXTENSION_ID;
    else process.env.PUBLIC_PROMPT_EXTENSION_ID = previous;
  });
  process.env.PUBLIC_PROMPT_EXTENSION_ID = listing;
  const fetch = t.mock.method(globalThis, 'fetch');
  const request = async result => {
    fetch.mock.mockImplementation(async () => { if (result instanceof Error) throw result; return result; });
    const reply = {};
    await extensionStatus({}, {
      setHeader(name, value) { reply[name] = value; }, status(code) { reply.code = code; return this; },
      json(data) { reply.body = data; },
    });
    return reply;
  };
  const check = async (result, expected) => {
    const { code, body } = await request(result);
    assert.equal(code, 200);
    assert.deepEqual(body, { id: expected });
  };
  await check({ ...success, url: url.replace('ai-prompt-index', 'empty-title') }, null);
  await check({ ...success, text: async () => '<title>Chrome Web Store</title>' }, null);
  await check({ ...success, url: url + 'a' }, null);
  // An unfinished check says nothing about the listing and must not be cached.
  for (const result of [
    { ...success, ok: false }, { ...success, url: 'https://consent.google.com/' }, new Error('timeout'),
    { ...success, text: async () => { throw Error('aborted'); } },
  ]) {
    const { code, body, 'Cache-Control': cache } = await request(result);
    assert.equal(code, 503);
    assert.equal('id' in body, false);
    assert.equal(cache, 'no-store');
  }
  await check(success, listing);
  process.env.PUBLIC_PROMPT_EXTENSION_ID = 'ibdoedfejahgdchlhfhglhddenoomcno';
  await check(success, null);
});

const modules = {
  '/convex/_generated/api.js': () => import('../convex/_generated/api.js'),
  '/convex/http.ts': () => import('../convex/http.ts'),
  '/convex/pro.ts': () => import('../convex/pro.ts'),
  '/convex/collections.ts': () => import('../convex/collections.ts'),
};
const plan = 'cplan_prompt_test';
const active = { status: 'active', plan_id: plan, period_start: Date.now() - 1000, period_end: Date.now() + 3600000 };

function harness(t) {
  const backend = convexTest(schema, modules);
  const alice = backend.withIdentity({ subject: 'user_alice' });
  const bob = backend.withIdentity({ subject: 'user_bob' });
  process.env.CLERK_SECRET_KEY = 'test-only';
  process.env.PROMPT_PRO_PLAN_ID = plan;
  const billing = { item: active, status: 200 };
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /^https:\/\/api.clerk.com\/v1\/users\/user_(alice|bob)\/billing\/subscription$/);
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    return Response.json({ subscription_items: [billing.item] }, { status: billing.status });
  };
  const send = (token, body) => backend.fetch('/extension/pro', {
    method: 'POST', headers: { 'X-Prompt-Device': token, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const call = async (token, body) => (await send(token, body)).json();
  const code = (user = alice) => user.action(api.pro.connect, {});
  const grant = async user => (await call(await code(user), { op: 'exchange' })).token;
  return { backend, alice, bob, billing, send, call, code, grant };
}

test('Only a valid subscription and signed-in account can issue a single-use code', async t => {
  const { backend, alice, billing, code, call } = harness(t);
  await assert.rejects(backend.action(api.pro.connect, {}));
  for (const item of [
    { ...active, plan_id: 'another-plan' }, { ...active, status: 'incomplete' },
    { ...active, status: 'past_due' }, { ...active, period_end: Date.now() - 1 },
    { ...active, ended_at: Date.now() - 1 },
    { ...active, status: 'canceled', period_end: Date.now() - 1 },
  ]) {
    billing.item = item;
    assert.equal((await alice.action(api.pro.membership, {})).active, false);
    await assert.rejects(code());
  }
  billing.item = { ...active, status: 'canceled' };
  const replaced = await code();
  const connection = await code();
  assert.equal((await call(replaced, { op: 'exchange' })).error, 'expired');
  assert.equal((await call(connection, { op: 'read' })).error, 'expired');
  const { token } = await call(connection, { op: 'exchange' });
  assert.equal(token.length, 64);
  assert.equal((await call(connection, { op: 'exchange' })).error, 'expired');
  billing.status = 503;
  assert.equal((await call(token, { op: 'read' })).error, 'billing');
  billing.status = 200;
  billing.item = { ...active, status: 'ended' };
  assert.equal((await call(token, { op: 'read' })).error, 'inactive');
  await alice.mutation(api.pro.revokeAll, {});
  billing.item = active;
  assert.equal((await call(token, { op: 'read' })).error, 'expired');
  assert.throws(() => extensionStoreUrl('ibdoedfejahgdchlhfhglhddenoomcno'));
  assert.throws(() => extensionStoreUrl('a'.repeat(32)));
  assert.equal(extensionStoreUrl(''), undefined);
});

test('An expired code and an expired device cannot be used', async t => {
  const { backend, code, grant, alice, call } = harness(t);
  const expire = () => backend.run(async ctx => {
    for (const row of await ctx.db.query('proDevices').take(20)) {
      await ctx.db.patch(row._id, { expires: Date.now() - 1 });
    }
  });
  const expired = await code();
  await expire();
  assert.equal((await call(expired, { op: 'exchange' })).error, 'expired');
  const device = await grant(alice);
  await expire();
  assert.equal((await call(device, { op: 'read' })).error, 'expired');
});

test('Workspace rejects cross-account access, stale edits, and invalid content', async t => {
  const { grant, alice, bob, call } = harness(t);
  const a = await grant(alice);
  const b = await grant(bob);
  const content = { kind: 'prompt', title: 'Email', rows: [{ key: 'Prompt', value: 'Write [TOPIC]' }] };
  const save = { op: 'save', revision: 0, content };
  const { items } = await call(a, save);
  const { id } = items[0];
  assert.deepEqual((await call(b, { op: 'read' })).items, []);
  for (const cmd of [{ op: 'history', id }, { op: 'delete', id, revision: 1 }, { ...save, id, revision: 1 }]) {
    assert.equal((await call(b, cmd)).error, 'missing');
  }
  assert.equal((await call(a, { ...save, id })).error, 'conflict');
  assert.equal((await call(a, { ...save, content: { ...content, kind: 'workflow' } })).error, 'invalid');
  for (let revision = 1; revision <= 22; revision++) {
    const updated = await call(a, { ...save, id, revision, content: { ...content, title: 'Edit ' + revision } });
    assert.equal(updated.items[0].revision, revision + 1);
  }
  const { versions } = await call(a, { op: 'history', id });
  assert.equal(versions.length, 20);
  assert.equal(versions[0].revision, 22);
  assert.deepEqual((await call(a, { op: 'delete', id, revision: 23 })).items, []);
  assert.equal((await call(a, { op: 'history', id })).error, 'missing');
  await call(a, { op: 'disconnect' });
  assert.equal((await call(a, { op: 'read' })).error, 'expired');
});

// Exercise the built React/Clerk components while stubbing only the external
// identity and billing service. Convex calls use the real application handlers.
async function checkout(t, alice, billing, errors) {
  const site = await mkdtemp(resolve(tmpdir(), 'prompt-pro-site-'));
  t.after(() => rm(site, { recursive: true, force: true }));
  execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', site], {
    env: {
      ...process.env,
      PUBLIC_PROMPT_PRO_ENABLED: 'true',
      PUBLIC_PROMPT_EXTENSION_ID: listing,
      PUBLIC_CONVEX_URL: 'https://pro-test.convex.cloud',
      PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from('test-pro.clerk.accounts.dev$').toString('base64'),
    },
    stdio: 'pipe',
  });
  billing.item = { ...active, plan_id: 'free' };
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const noJS = await browser.newPage({ javaScriptEnabled: false });
  await noJS.route('**/*', route => route.abort());
  for (const path of ['/', '/extension/', '/pro/']) {
    await noJS.setContent(readFileSync(site + path + 'index.html', 'utf8'));
    const install = noJS.getByRole('link', { name: 'Add to Chrome — Free', exact: true });
    assert.ok(await install.isVisible(), path);
    assert.equal(await install.getAttribute('href'), extensionStoreUrl(listing));
    assert.doesNotMatch(await noJS.locator('body').innerText(), /Coming soon to the Chrome Web Store/);
  }
  await noJS.close();
  const page = await browser.newPage({ viewport: { width: 375, height: 740 } });
  page.setDefaultTimeout(5000);
  page.on('pageerror', err => errors.push(err.message));
  await page.addInitScript(() => {
    const listeners = [];
    const user = { id: 'user_alice', externalAccounts: [] };
    const session = {
      id: 'sess_test', user, status: 'active', lastActiveOrganizationId: null,
      lastActiveToken: { jwt: { claims: { sub: user.id } } },
      getToken: async ({ template }) => template === 'convex' ? 'mock-token' : null,
    };
    window.Clerk = {
      loaded: true, status: 'ready', load: async () => {}, client: { sessions: [] },
      session: null, user: null, organization: null,
      addListener(fn) { listeners.push(fn); fn(this); return () => {}; },
      on(event, fn, options) { if (event === 'status' && options?.notify) fn('ready'); },
      off() {}, mountUserButton() {}, unmountUserButton() {},
      openSignIn(options) {
        window.loginReturn = [options.forceRedirectUrl, options.signUpForceRedirectUrl];
        this.session = session;
        this.user = user;
        this.client.sessions = [session];
        listeners.forEach(fn => fn(this));
      },
      __internal_openCheckout(options) {
        window.checkout = [options.planId, options.planPeriod, options.for, options.newSubscriptionRedirectUrl];
        options.onSubscriptionComplete();
      },
      __internal_openSubscriptionDetails() { window.managed = true; },
    };
  });
  let listed = false;
  let down = false;
  const origin = 'http://127.0.0.1:4321';
  await page.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin && url.pathname === '/api/extension-status/') {
      return down ? route.fulfill({ status: 503, json: {} }) : route.fulfill({ json: { id: listed ? listing : null } });
    }
    if (url.host === 'pro-test.convex.cloud') {
      assert.equal(req.headers().authorization, 'Bearer mock-token');
      const { path } = req.postDataJSON();
      assert.ok(['pro:membership', 'pro:connect', 'pro:revokeAll'].includes(path));
      const name = path.split(':')[1];
      const value = name === 'revokeAll' ? await alice.mutation(api.pro.revokeAll, {}) : await alice.action(api.pro[name], {});
      return route.fulfill({ json: { status: 'success', value }, headers: { 'access-control-allow-origin': origin } });
    }
    if (url.origin !== origin) return route.abort();
    return route.fulfill({ path: site + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '') });
  });
  await page.goto(origin + '/pro/');
  await page.getByText('Store link unavailable').waitFor();
  assert.doesNotMatch(await page.locator('.paid').innerText(), /Coming soon/);
  await page.getByText('Sign in to manage your account').click();
  await page.getByRole('button', { name: 'Refresh plan' }).waitFor();
  assert.equal(await page.getByText('Upgrade to Pro').count(), 0);
  await page.getByText(/Pro signup is unavailable right now/).waitFor();
  assert.equal(await page.getByText(/Add to Chrome/).count(), 0);
  const visit = async path => {
    const status = page.waitForResponse(origin + '/api/extension-status/');
    await page.goto(origin + path);
    await (await status).finished();
    const link = page.getByRole('link', { name: 'Add to Chrome — Free', exact: true });
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), extensionStoreUrl(listing));
    assert.equal(await page.getByText('Store link unavailable').count(), 0);
  };
  // A failed check keeps the install links but never opens checkout.
  down = true;
  for (const path of ['/', '/extension/', '/pro/']) await visit(path);
  await page.getByText('Sign in to manage your account').click();
  await page.getByText(/Pro signup is unavailable right now/).waitFor();
  assert.equal(await page.getByText('Upgrade to Pro').count(), 0);
  down = false;
  listed = true;
  await page.getByRole('button', { name: 'Refresh plan' }).click();
  await page.getByText('Upgrade to Pro').waitFor();
  assert.equal(await page.getByText(/Pro signup is unavailable/).count(), 0);
  for (const path of ['/', '/extension/', '/pro/']) {
    await visit(path);
    assert.doesNotMatch(await page.locator('body').innerText(), /Coming soon to the Chrome Web Store/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375);
    if (path === '/extension/') {
      await page.getByText('Try interactive demo').click();
      await page.locator('[data-field=TOPIC]').fill('Writing a newsletter');
      assert.match(await page.locator('[data-prompt]').textContent(), /Writing a newsletter/);
    }
  }
  await page.getByText('Sign in to get Pro').click();
  await page.getByText('Upgrade to Pro').click();
  assert.deepEqual(await page.evaluate(() => window.loginReturn), ['/pro/', '/pro/']);
  assert.deepEqual(await page.evaluate(() => window.checkout), [plan, 'month', 'user', '/pro/']);
  // Client-side checkout completion alone must never grant access.
  await page.getByText(/Checkout completed/).waitFor();
  assert.equal(await page.getByText('Get connection code').count(), 0);
  billing.item = active;
  await page.getByRole('button', { name: 'Refresh plan' }).click();
  await page.getByText('Pro is active').waitFor();
  await page.getByText('Manage subscription').click();
  assert.ok(await page.evaluate(() => window.managed));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375);
  return page;
}

test('Two Chrome profiles share Pro items, reuse fields, restore revisions, and lose access on revocation', async t => {
  const { send, alice, billing } = harness(t);
  const dir = resolve('output/ai-prompt-index');
  const errors = [];
  const website = await checkout(t, alice, billing, errors);
  async function device(seedLocal = false) {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium', viewport: { width: 340, height: 780 },
      args: ['--disable-extensions-except=' + dir, '--load-extension=' + dir],
    });
    t.after(() => context.close());
    context.setDefaultTimeout(5000);
    // Never forward test device requests to a real deployment.
    await context.route(/^https?:/, async route => {
      if (route.request().url() !== 'https://quick-wolf-789.convex.site/extension/pro') {
        return route.abort();
      }
      const req = route.request();
      const response = await send(req.headers()['x-prompt-device'], req.postDataJSON());
      await route.fulfill({ status: response.status, contentType: 'application/json', body: await response.text() });
    });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(new URL('panel.html', worker.url()).href);
    await page.locator('#results .row').first().waitFor();
    if (seedLocal) {
      await page.locator('[data-slug=blog-post-outline-generator] + .star').click();
      await page.locator('.star[aria-pressed=true]').waitFor();
    }
    await page.locator('#pro-button').click();
    await website.getByRole('button', { name: /Get connection code|Replace code/ }).click();
    await website.getByText('Copy connection code').waitFor();
    const code = await website.getByLabel('Connection code', { exact: true }).inputValue();
    await page.locator('#pair-code').fill(code);
    await page.locator('#pair-form button').click();
    await page.getByText(/^Synced/).waitFor();
    return page;
  }
  const a = await device(true);
  assert.deepEqual(await alice.query(api.collections.getUserFavorites, {}), []);
  await a.locator('#import').click();
  await a.getByText('Synced · 1 saved').waitFor();
  assert.deepEqual(await alice.query(api.collections.getUserFavorites, {}), ['blog-post-outline-generator']);
  const b = await device();
  async function create(kind, title, rows) {
    await a.locator('[data-create=' + kind + ']').click();
    await a.locator('#name').fill(title);
    for (const [i, [key, value]] of rows.entries()) {
      if (kind !== 'prompt') await a.locator('#rows input').nth(i).fill(key);
      await a.locator('#rows textarea').nth(i).fill(value);
    }
    await a.locator('#compose .primary').click();
    await a.getByText(title, { exact: false }).first().waitFor();
    await a.getByText(/^Synced/).waitFor();
  }
  await create('profile', 'Agency', [['AUDIENCE', 'Founders']]);
  await create('prompt', 'Pitch', [['', 'Write a pitch for [AUDIENCE].']]);
  await create('workflow', 'Research', [['Brief', 'Plan [TOPIC] for [AUDIENCE]'], ['Check', 'Review [TOPIC]']]);
  await b.locator('#refresh').click();
  const row = (page, name) => page.locator('#items .row').filter({ hasText: name });
  await row(b, 'Research').getByText('Use').click();
  await b.locator('[name=TOPIC]').fill('discovery');
  await b.locator('#profile').selectOption({ label: 'Agency' });
  await b.locator('#apply').click();
  assert.equal(await b.locator('#preview').textContent(), 'Plan discovery for Founders');
  await b.locator('#stages button').last().click();
  assert.equal(await b.locator('#preview').textContent(), 'Review discovery');
  await b.locator('#back').click();
  await b.getByText(/^Synced/).waitFor();
  await row(b, 'Pitch').getByText('Edit').click();
  await b.locator('#rows textarea').fill('New version');
  await b.locator('#compose .primary').click();
  await b.getByText('Private prompt · v2').waitFor();
  await row(b, 'Pitch').getByText('Edit').click();
  await b.locator('#history').click();
  await b.locator('#versions summary').click();
  await b.locator('#versions button').click();
  await b.getByText('Private prompt · v3').waitFor();
  await row(b, 'Pitch').getByText('Use').click();
  assert.match(await b.locator('#preview').textContent(), /Write a pitch/);
  await b.locator('#back').click();
  await b.getByText(/^Synced/).waitFor();
  await b.locator('#pro-button').click();
  await b.locator('[data-slug=flashcard-generator] + .star').click();
  await b.locator('[data-slug=flashcard-generator] + .star[aria-pressed=true]').waitFor();
  assert.equal((await alice.query(api.collections.getUserFavorites, {})).length, 2);
  await a.locator('#refresh').click();
  await a.getByText('Private prompt · v3').waitFor();
  assert.equal(await a.evaluate(() => document.documentElement.scrollWidth), 340);
  website.once('dialog', dialog => dialog.accept());
  await website.getByText('Disconnect all devices').click();
  await website.getByText('All device connections revoked.').waitFor();
  await a.locator('#refresh').click();
  await a.locator('#pair-code').waitFor();
  assert.equal(await a.locator('#items .row').count(), 0);
  assert.deepEqual(errors, []);
});

test('account bookmarks are idempotent, scoped to the signed-in owner and removable', async () => {
  const backend = convexTest(schema, modules);
  const alice = backend.withIdentity({ subject: 'user_alice' });
  const bob = backend.withIdentity({ subject: 'user_bob' });
  const args = { promptSlug: 'ai-slop-remover' };
  await assert.rejects(backend.mutation(api.collections.savePrompt, args));
  await alice.mutation(api.collections.savePrompt, args);
  await alice.mutation(api.collections.savePrompt, args);
  await bob.mutation(api.collections.removePrompt, args);
  assert.deepEqual(await alice.query(api.collections.getUserFavorites, {}), [args.promptSlug]);
  assert.deepEqual(await bob.query(api.collections.getUserFavorites, {}), []);
  await alice.mutation(api.collections.removePrompt, args);
  assert.deepEqual(await alice.query(api.collections.getUserFavorites, {}), []);
});
