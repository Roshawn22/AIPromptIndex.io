import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeHTML } from 'entities';
import { SEO_TITLE_MAX } from '../localization/seo-limits.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const sourceRoots = [
  'src/components',
  'src/data',
  'src/layouts',
  'src/pages',
].map((relativePath) => path.join(repoRoot, relativePath));

const distRoot = path.join(repoRoot, 'dist');

const blockedSourcePatterns = [
  /\/prompts\/?\?type=/,
  /\/prompts\/?\?category=/,
  /https:\/\/aipromptindex\.io\/prompts\/?\?type=/,
  /https:\/\/aipromptindex\.io\/prompts\/?\?category=/,
];

const textExtensions = new Set([
  '.astro',
  '.css',
  '.html',
  '.js',
  '.json',
  '.md',
  '.mjs',
  '.ts',
  '.tsx',
  '.xml',
]);

function walkFiles(startPath) {
  if (!fs.existsSync(startPath)) return [];
  const entries = fs.readdirSync(startPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(startPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (entry.isFile() && textExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

function relative(filePath) {
  return path.relative(repoRoot, filePath);
}

function findPatternIssues(files, patterns, label) {
  const issues = [];

  for (const filePath of files) {
    const text = fs.readFileSync(filePath, 'utf8');
    const lines = text.split('\n');

    lines.forEach((line, index) => {
      for (const pattern of patterns) {
        if (pattern.test(line)) {
          issues.push({
            label,
            file: relative(filePath),
            line: index + 1,
            text: line.trim(),
          });
        }
      }
    });
  }

  return issues;
}

function findPageIssues(files) {
  const issues = [];
  const seen = new Map();
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('href="/prompts/dall-e/image-generation/"')) {
      issues.push({ label: 'link to retired collection', file: relative(file), line: 1, text: 'link directly to /tools/dall-e/' });
    }
    const title = decodeHTML(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').trim();
    const label = !/AI Prompt Index|AIPromptIndex/.test(title) ? 'missing title or site name'
      : title.length > SEO_TITLE_MAX ? 'title too long'
      : seen.has(title) ? `duplicate title with ${seen.get(title)}` : null;
    if (label) issues.push({ label, file: relative(file), line: 1, text: title });
    seen.set(title, relative(file));
  }
  return issues;
}

function findSitemapQueryUrls() {
  const issues = [];
  const sitemapFiles = walkFiles(distRoot).filter((filePath) => /sitemap.*\.xml$/.test(path.basename(filePath)));

  for (const filePath of sitemapFiles) {
    const text = fs.readFileSync(filePath, 'utf8');
    for (const match of text.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const url = match[1];
      if (url.includes('?')) {
        issues.push({
          label: 'sitemap query URL',
          file: relative(filePath),
          line: 1,
          text: url,
        });
      }
    }
  }

  return issues;
}

// A source edit can look fine in JSON while a loader silently drops the new fields.
// Verify the generated documents and sitemap together, including links inside details.
function findEditorialIssues() {
  const issues = [];
  const dates = new Map();
  for (const file of distFiles.filter((f) => /sitemap.*\.xml$/.test(path.basename(f)))) {
    for (const [, entry] of fs.readFileSync(file, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
      if (loc) dates.set(new URL(loc).pathname, entry.match(/<lastmod>([^<]+)/)?.[1]?.slice(0, 10));
    }
  }
  const read = (file) => JSON.parse(fs.readFileSync(path.join(repoRoot, 'src/data', file), 'utf8'));
  const pages = [
    ...read('seo/bestof-pages.json').map((page) => [`/best/${page.slug}/`, page]),
    ...read('seo/audience-pages.json').map((page) => [`/prompts/for/${page.slug}/`, page]),
    ...read('seo/tool-category-pages.json').map((page) => [`/prompts/${page.tool}/${page.category}/`, page]),
  ].filter(([, page]) => page.lastReviewed);
  for (const file of fs.readdirSync(path.join(repoRoot, 'src/data/prompts'))) {
    if (!file.endsWith('.json')) continue;
    const prompt = read('prompts/' + file);
    if (prompt.faqs) pages.push([`/prompts/${prompt.slug}/`, prompt]);
  }
  for (const [route, page] of pages) {
    const file = path.join(distRoot, route, 'index.html');
    const report = (label, text) => issues.push({ label, file: relative(file), line: 1, text });
    const edited = page.lastReviewed || page.lastUpdated || page.dateAdded;
    if (!dates.get(route) || dates.get(route) < edited) report('missing or stale sitemap date', route);
    if (!fs.existsSync(file)) {
      report('missing editorial page', route);
      continue;
    }
    const html = fs.readFileSync(file, 'utf8');
    const visible = decodeHTML(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
    for (const slug of page.exampleSlugs ?? []) {
      const href = `/prompts/${slug}/`;
      if (!html.includes(`href="${href}"`) || !dates.has(href)) report('missing example link or target', href);
    }
    for (const section of page.sections ?? []) {
      if (!visible.includes(section.heading)) report('missing editorial section', section.heading);
    }
    if (!page.faqs?.length) continue;
    const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, json]) => JSON.parse(json)).find((item) => item['@type'] === 'FAQPage');
    for (const { q, a } of page.faqs) {
      if (!visible.includes(q) || !visible.includes(a) ||
          !schema?.mainEntity?.some((entry) => entry.name === q && entry.acceptedAnswer?.text === a)) {
        report('FAQ missing from HTML or schema', q);
      }
    }
  }
  return issues;
}

// A retired collection must disappear from discovery while its prompts stay available.
function findDiscoveryIssues() {
  const issues = [];
  const report = (file, text) => issues.push({ label: 'discovery', file, line: 1, text });
  const retired = '/prompts/dall-e/image-generation/';
  const hub = '/tools/dall-e/';
  const { redirects } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8'));
  if (!redirects.some(r => r.source === retired && r.destination === hub && r.permanent)) {
    report('vercel.json', 'missing permanent redirect for ' + retired);
  }
  const sitemap = distFiles.filter(f => /sitemap.*\.xml$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('');
  const search = fs.readFileSync(path.join(distRoot, 'search-index.json'), 'utf8');
  if (sitemap.includes(retired) || search.includes(retired) || fs.existsSync(path.join(distRoot, retired, 'index.html'))) {
    report('dist', 'retired collection remains discoverable');
  }
  if (!sitemap.includes('https://aipromptindex.io' + hub + '</loc>')) report('dist', 'missing DALL-E hub');
  for (const route of ['/compare/', '/prompt-of-the-day/']) {
    const html = fs.readFileSync(path.join(distRoot, route, 'index.html'), 'utf8');
    if (!html.includes('content="noindex, follow"') || html.includes('hreflang=') || sitemap.includes(route + '</loc>')) {
      report(route, 'utility must remain noindex, follow without locale alternates or sitemap entries');
    }
  }
  return issues;
}

const sourceFiles = sourceRoots.flatMap(walkFiles);
const distFiles = walkFiles(distRoot);
const htmlFiles = distFiles.filter((filePath) => path.extname(filePath) === '.html');

const issues = [
  ...findPatternIssues(sourceFiles, blockedSourcePatterns, 'source prompt query link'),
  ...findPatternIssues(htmlFiles, blockedSourcePatterns, 'built prompt query link'),
  ...findSitemapQueryUrls(),
  ...findDiscoveryIssues(),
  ...findPageIssues(htmlFiles),
  ...findEditorialIssues(),
];

if (issues.length > 0) {
  console.error('Indexing regression guard failed:');
  for (const issue of issues) {
    console.error(`- ${issue.label}: ${issue.file}:${issue.line}`);
    console.error(`  ${issue.text}`);
  }
  process.exit(1);
}

console.log(`Indexing regression guard passed (${sourceFiles.length} source files, ${htmlFiles.length} built HTML files).`);
