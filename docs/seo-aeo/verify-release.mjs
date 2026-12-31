// Manual, read-only check of the public site. Sends GET and HEAD requests only.
// Run from the repository root before and after an approved release:
//   node docs/seo-aeo/verify-release.mjs
// Before the release the lines marked "PR #60" should fail. Afterwards every line should pass.
// To test the page checks against a local build, pass its address. That skips the
// redirect and API checks, which only exist on Vercel, and the per-URL status check.
const site = 'https://aipromptindex.io';
const base = process.argv[2]?.replace(/\/$/, '') ?? site;
const live = base === site;
const www = 'https://www.aipromptindex.io';
const store = 'https://chromewebstore.google.com/detail/fllepjkecegcojnodiinfckancijblmp';
const retired = '/prompts/dall-e/image-generation/';

// A unique query avoids reading an edge copy cached before the release.
const fresh = `release-check=${Date.now()}`;
const request = (url, method = 'GET') => fetch(url, {
  method,
  redirect: 'manual',
  headers: { 'user-agent': 'aipromptindex-release-check' },
  signal: AbortSignal.timeout(15_000),
});
const page = async path => {
  const response = await request(`${base}${path}${path.includes('?') ? '&' : '?'}${fresh}`);
  return { status: response.status, headers: response.headers, html: await response.text() };
};
const robots = html => html.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/)?.[1];
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

const results = [];
const check = async (label, changedByPR, run, liveOnly = false) => {
  if (liveOnly && !live) return;
  let detail;
  try {
    detail = await run();
  } catch (error) {
    detail = `request failed: ${error.message}`;
  }
  results.push({ label, changedByPR, ok: detail === true, detail: detail === true ? '' : String(detail) });
};
const redirects = async (from, to) => {
  const response = await request(from, 'HEAD');
  const location = response.headers.get('location');
  const target = location && new URL(location, from).href;
  return (response.status === 308 && target === to) || `${response.status} ${target ?? 'no redirect'}`;
};

await Promise.all([
  check('www root redirects', false, () => redirects(`${www}/`, `${site}/`), true),
  check('www sitemap redirects', false, () => redirects(`${www}/sitemap-index.xml`, `${site}/sitemap-index.xml`), true),
  check('www /prompts/ redirects', true, () => redirects(`${www}/prompts/`, `${site}/prompts/`), true),
  check('www keeps the query string', true, () =>
    redirects(`${www}/tools/chatgpt/?ref=release-check`, `${site}/tools/chatgpt/?ref=release-check`), true),
  check('retired DALL-E page redirects', true, () =>
    redirects(`${site}${retired}?ref=release-check`, `${site}/tools/dall-e/?ref=release-check`), true),
  ...['/', '/extension/', '/pro/'].map(path => check(`${path} links to the store without JavaScript`, true, async () => {
    const { status, html } = await page(path);
    const visible = html.replace(/<template[\s\S]*?<\/template>/g, '');
    if (status !== 200) return status;
    if (visible.includes('Coming soon to the Chrome Web Store')) return 'still says "Coming soon"';
    return visible.includes(`href="${store}"`) || 'no install link in the initial HTML';
  })),
  check('store listing check returns the ID', false, async () => {
    const body = await (await request(`${site}/api/extension-status/`)).json();
    return store.endsWith(String(body.id)) || JSON.stringify(body);
  }, true),
  check('Pro shows $4.99', false, async () => (await page('/pro/')).html.includes('4.99') || 'price missing'),
  check('Pro sign-in is part of the build', false, async () =>
    (await page('/pro/')).html.includes('Renews monthly until canceled') || 'Pro is switched off in this build'),
  check('home is indexable and names the brand', true, async () => {
    const { headers, html } = await page('/');
    if (headers.get('x-robots-tag')?.includes('noindex') || robots(html)?.includes('noindex')) return 'noindex';
    return /<meta[^>]+property="og:site_name"[^>]+content="AI Prompt Index"/.test(html) || 'og:site_name differs';
  }),
  ...['/compare/', '/prompt-of-the-day/'].map(path => check(`${path} is noindex, follow`, true, async () => {
    const value = robots((await page(path)).html);
    return value === 'noindex, follow' || value;
  })),
  check('business guide has no time-saved estimates', true, async () =>
    !(await page('/guides/chatgpt-for-business/')).html.includes('Time saved:') || 'estimates still present'),
  ...['/tools/dall-e/', '/best/dall-e-art-prompts/'].map(path => check(`${path} says DALL-E is retired`, true, async () =>
    (await page(path)).html.includes('OpenAI retired DALL-E') || 'notice missing')),
  check('llms.txt lists the extension and pricing', true, async () => {
    const { html } = await page('/llms.txt');
    return (html.includes(`${site}/extension/`) && html.includes(`${site}/pro/`)) || 'links missing';
  }),
  check('unknown page returns 404', false, async () => {
    const { status } = await page('/release-check-missing-page/');
    return status === 404 || status;
  }),
]);

// The sitemap must list live pages only. HEAD requests, eight at a time.
await check('sitemap omits the retired page', true, async () => {
  const urls = locations((await page('/sitemap-0.xml')).html);
  return (urls.length > 0 && !urls.includes(site + retired)) || `${urls.length} URLs, retired page still listed`;
});
const listed = locations((await page('/sitemap-0.xml')).html);
await check('sitemap lists the eight Portuguese pages', false, async () => {
  const count = listed.filter(url => url.startsWith(`${site}/pt-BR/`)).length;
  return count === 8 || `${count} listed`;
});
await check('every sitemap URL returns 200', false, async () => {
  const urls = listed;
  const queue = [...urls];
  const bad = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const { status } = await request(url, 'HEAD');
      if (status !== 200) bad.push(`${status} ${new URL(url).pathname}`);
    }
  }));
  return (urls.length > 0 && bad.length === 0) || bad.join(', ') || 'empty sitemap';
}, true);

for (const { label, changedByPR, ok, detail } of results.sort((a, b) => a.label.localeCompare(b.label))) {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${changedByPR ? 'PR #60 ' : 'already '}  ${label}${detail ? `  (${detail})` : ''}`);
}
const failed = results.filter(result => !result.ok);
console.log(`\n${results.length - failed.length} of ${results.length} passed. Sitemap URLs: ${listed.length}.`);
console.log(`Unexpected failures (not changed by PR #60): ${failed.filter(result => !result.changedByPR).length}`);
process.exitCode = failed.length ? 1 : 0;
