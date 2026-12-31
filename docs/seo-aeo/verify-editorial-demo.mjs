// Manual, local-only check. Run from the repository root after npm run build.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const catalog = 'src/data/prompts/';
const files = (await readdir(catalog)).filter(file => file.endsWith('.json')).sort();
assert.ok(files.length, 'No prompt fixtures');
const meeting = {
  MEETING_TYPE: 'Library reopening review',
  PARTICIPANTS: 'Facilities lead and events coordinator',
  MEETING_CONTENT: 'Facilities will inspect the ramp by Friday. The opening date is undecided.',
  AGENDA_ITEMS: 'Confirm the inspection owner and flag missing dates.',
};
const browser = await chromium.launch();
try {
  // Intercept every request. There is no fallback to a live site or analytics.
  const origin = 'https://demo.invalid';
  const open = async () => {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    page.setDefaultTimeout(6000);
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
      const path = 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
      await route.fulfill({ path });
    });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async text => { window.lastCopy = text; } },
      });
    });
    return page;
  };
  const counts = {};
  let fields = 0;
  const repeated = [];
  let placements = 0;
  let usedMeeting = false;
  const verify = async (page, file) => {
    const p = JSON.parse(await readFile(catalog + file, 'utf8'));
    const isMeeting = p.slug === 'meeting-notes-summarizer';
    await page.goto(origin + '/prompt-builder/?prompt=' + p.slug);
    await page.locator('.editor .prompt-box pre').waitFor();
    assert.equal(await page.locator('[data-selected]').textContent(), p.title, file);
    let expected = p.promptText;
    for (const { name } of p.variables) {
      const token = '[' + name + ']';
      const uses = p.promptText.split(token).length - 1;
      assert.ok(uses, file + ' missing ' + token);
      placements += uses;
      if (uses > 1) repeated.push({ slug: p.slug, name, uses });
      const value = isMeeting ? meeting[name] : 'sample-' + name;
      assert.ok(value, file + ' needs a fixture for ' + name);
      await page.locator('.editor [name="' + name + '"]').fill(value);
      expected = expected.replaceAll(token, value);
    }
    // Unrelated bracketed examples must survive unchanged.
    assert.equal(await page.locator('.editor .prompt-box pre').textContent(), expected, file);
    await page.locator('.editor .prompt-box button.btn').click();
    assert.equal(await page.evaluate(() => window.lastCopy), expected, file);
    if (isMeeting) {
      usedMeeting = true;
      await page.getByRole('button', { name: 'Reset to defaults' }).click();
      assert.equal(await page.locator('.editor .prompt-box pre').textContent(), p.promptText);
    }
    counts[p.category] = (counts[p.category] ?? 0) + 1;
    fields += p.variables.length;
  };
  // Each template is independent, so six isolated pages share the list.
  const queue = [...files];
  await Promise.all(Array.from({ length: 6 }, async () => {
    const page = await open();
    for (let file = queue.shift(); file; file = queue.shift()) await verify(page, file);
  }));
  assert.ok(usedMeeting);
  assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), files.length);
  console.log({ templates: files.length, fields, placements, repeated, counts });

  const page = await open();
  await page.goto(origin + '/prompt-checker/');
  const score = page.locator('.check-panel strong[aria-live]');
  await page.locator('#draft').fill('Summarize [NOTES].');
  assert.equal(await score.textContent(), '1 of 5');
  assert.match(await page.locator('.check-warning').textContent(), /\[NOTES\]/);
  const revised = 'Summarize the notes for project leads in a table. Flag missing dates. Notes: ' + meeting.MEETING_CONTENT;
  await page.locator('#draft').fill(revised);
  assert.equal(await score.textContent(), '5 of 5');
  assert.equal(await page.locator('.check-warning').count(), 0);
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).click();
  assert.equal(await page.evaluate(() => window.lastCopy), revised);
  console.log('Meeting reset, checklist cues, placeholder warning and checker copy passed.');
} finally {
  await browser.close();
}
