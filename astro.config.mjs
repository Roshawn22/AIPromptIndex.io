// @ts-check
import { defineConfig } from 'astro/config';
import { sourceFingerprint } from './scripts/localization/source-fingerprint.mjs';
import fs from 'node:fs';
import path from 'node:path';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import sentry from '@sentry/astro';

const repoRoot = process.cwd();
const promptsDirPath = path.join(repoRoot, 'src/data/prompts');
const blogDirPath = path.join(repoRoot, 'src/data/blog');
const guidesDirPath = path.join(repoRoot, 'src/data/guides');
const i18nDirPath = path.join(repoRoot, 'src/data/i18n');
const bestofPagesPath = path.join(repoRoot, 'src/data/seo/bestof-pages.json');

/**
 * @template T
 * @param {string} filePath
 * @param {T} fallback
 * @returns {T | any}
 */
function loadJsonFile(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

/**
 * @param {string} pathname
 */
function normalizePathname(pathname) {
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withLeadingSlash.replace(/\/$/, '') || '/';
}

/**
 * @param {string | number | Date | undefined | null} value
 * @returns {Date | null}
 */
function parseDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.valueOf()) ? null : date;
}

/**
 * @param {Date | null | undefined} value
 * @returns {string | null}
 */
function toSitemapDate(value) {
  return value ? value.toISOString() : null;
}

/**
 * @param {(Date | null | undefined)[]} dates
 */
function maxDate(dates) {
  return dates.reduce((latest, current) => {
    if (!current) return latest;
    return !latest || current > latest ? current : latest;
  }, /** @type {Date | null} */ (null));
}

/**
 * @param {string} dirPath
 * @param {string} extension
 */
function listFiles(dirPath, extension) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath)
    .filter((fileName) => fileName.endsWith(extension))
    .sort((a, b) => a.localeCompare(b));
}

/**
 * @param {string} filePath
 */
function readFrontmatter(filePath) {
  try {
    const text = fs.readFileSync(filePath, 'utf8');
    const match = text.match(/^---\n([\s\S]*?)\n---/);
    return match ? match[1] : '';
  } catch {
    return '';
  }
}

/**
 * @param {string} frontmatter
 * @param {string} key
 */
function readFrontmatterValue(frontmatter, key) {
  const patterns = [
    new RegExp(`^${key}:\\s*"([^"]*)"`, 'm'),
    new RegExp(`^${key}:\\s*'([^']*)'`, 'm'),
    new RegExp(`^${key}:\\s*([^\\n]+)`, 'm'),
  ];
  for (const pattern of patterns) {
    const match = frontmatter.match(pattern);
    if (match) return match[1].trim();
  }
  return null;
}

const publishedPrompts = listFiles(promptsDirPath, '.json')
  .map((fileName) => loadJsonFile(path.join(promptsDirPath, fileName), null))
  .filter((prompt) => prompt && prompt.slug)
  .map((prompt) => ({
    ...prompt,
    lastUpdatedDate: parseDate(prompt.lastUpdated || prompt.dateAdded),
  }));

const blogPosts = listFiles(blogDirPath, '.md').map((fileName) => {
  const filePath = path.join(blogDirPath, fileName);
  const frontmatter = readFrontmatter(filePath);
  return {
    slug: fileName.replace(/\.md$/, ''),
    lastUpdatedDate: parseDate(
      readFrontmatterValue(frontmatter, 'updatedDate') ||
      readFrontmatterValue(frontmatter, 'pubDate')
    ),
  };
});

const guides = listFiles(guidesDirPath, '.md').map((fileName) => {
  const filePath = path.join(guidesDirPath, fileName);
  const frontmatter = readFrontmatter(filePath);
  return {
    slug: fileName.replace(/\.md$/, ''),
    lastUpdatedDate: parseDate(
      readFrontmatterValue(frontmatter, 'updatedDate') ||
      readFrontmatterValue(frontmatter, 'pubDate')
    ),
  };
});

const staticSitemapExcludedPaths = new Set(['/404', '/compare', '/prompt-of-the-day']);
const bestofPages = /** @type {any[]} */ (loadJsonFile(bestofPagesPath, []));
const seoDir = path.join(repoRoot, 'src/data/seo');

function buildRouteLastmodMap() {
  /** @type {Map<string, string>} */
  const routeDates = new Map();
  /**
   * @param {string} pathname
   * @param {Date | null | undefined} date
   */
  const addRouteDate = (pathname, date) => {
    const sitemapDate = toSitemapDate(date);
    if (!sitemapDate) return;
    routeDates.set(normalizePathname(pathname), sitemapDate);
  };

  const latestPromptDate = maxDate(publishedPrompts.map((p) => p.lastUpdatedDate));
  const latestBlogDate = maxDate(blogPosts.map((p) => p.lastUpdatedDate));
  const latestGuideDate = maxDate(guides.map((g) => g.lastUpdatedDate));

  addRouteDate('/', maxDate([latestPromptDate, parseDate('2026-12-30')]));
  for (const route of ['/about', '/extension', '/pro', '/categories/writing', '/tools/dall-e']) {
    addRouteDate(route, parseDate('2026-12-30'));
  }
  addRouteDate('/research/prompt-fields', parseDate('2026-12-22'));
  addRouteDate('/research/prompt-overlap', parseDate('2026-12-22'));
  addRouteDate('/prompts', latestPromptDate);
  addRouteDate('/blog', latestBlogDate);
  addRouteDate('/guides', latestGuideDate);

  for (const prompt of publishedPrompts) {
    addRouteDate(`/prompts/${prompt.slug}`, prompt.lastUpdatedDate);
  }
  for (const post of blogPosts) {
    addRouteDate(`/blog/${post.slug}`, post.lastUpdatedDate);
  }
  for (const guide of guides) {
    addRouteDate(`/guides/${guide.slug}`, guide.lastUpdatedDate);
  }
  // Use recorded editorial changes. Rebuilding the site is not a content edit.
  for (const page of bestofPages) {
    addRouteDate(`/best/${page.slug}`, parseDate(page.lastReviewed));
  }
  const lessons = loadJsonFile(path.join(seoDir, 'collection-lessons.json'), {});
  for (const [slug, lesson] of Object.entries(lessons)) {
    const route = slug === 'marketing' ? '/categories/marketing' : `/best/${slug}`;
    addRouteDate(route, maxDate([parseDate(routeDates.get(route)), parseDate(lesson.date)]));
  }
  addRouteDate('/best', parseDate('2026-12-22'));
  for (const page of loadJsonFile(path.join(seoDir, 'audience-pages.json'), [])) {
    addRouteDate(`/prompts/for/${page.slug}`, parseDate(page.lastReviewed));
  }
  for (const page of loadJsonFile(path.join(seoDir, 'tool-category-pages.json'), [])) {
    addRouteDate(`/prompts/${page.tool}/${page.category}`, parseDate(page.lastReviewed));
  }
  for (const [route, edit] of Object.entries(loadJsonFile(path.join(seoDir, 'localized-text-edits.json'), {}))) {
    addRouteDate(route, parseDate(edit.lastEdited));
  }

  return routeDates;
}

const routeLastmodMap = buildRouteLastmodMap();

const astroMode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
const publicEnv = loadEnv(astroMode, repoRoot, 'PUBLIC_');
// Every folder under src/data/i18n with a pilot-pages.json is a localized locale (en holds sources).
const localizedLocales = fs.existsSync(i18nDirPath)
  ? fs.readdirSync(i18nDirPath)
      .filter((name) => name !== 'en' && fs.existsSync(path.join(i18nDirPath, name, 'pilot-pages.json')))
      .sort()
  : [];

// A locale is approved when every page is approved against the current English source.
const approvedLocales = localizedLocales.filter((locale) => {
  const pilot = loadJsonFile(path.join(i18nDirPath, locale, 'pilot-pages.json'), { pages: {} });
  const pages = Object.values(pilot.pages || {});
  return pages.length > 0 && pages.every(
    (page) => page
      && page.reviewStatus === 'approved'
      && page.sourceFingerprint === sourceFingerprint(repoRoot, page, bestofPages)
  );
});
const indexableLocales = publicEnv.PUBLIC_LOCALIZATION_PILOT_INDEXABLE === 'true' ? approvedLocales : [];
/** @param {string} value */
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const localePrefixPattern = localizedLocales.length > 0
  ? new RegExp(`^/(${localizedLocales.map(escapeRegExp).join('|')})(?=/|$)`)
  : null;

// Sentry's build plugin emits source maps so it can upload them. Uploading needs
// SENTRY_AUTH_TOKEN (plus SENTRY_ORG/SENTRY_PROJECT); without it the maps would
// just be served publicly from dist/, so keep them off until a token exists.
const sentryUploadsSourceMaps = Boolean(process.env.SENTRY_AUTH_TOKEN);

export default defineConfig({
    site: 'https://aipromptindex.io',
    output: 'static',
    trailingSlash: 'always',
    i18n: {
      defaultLocale: 'en',
      locales: ['en', ...localizedLocales],
      routing: {
        prefixDefaultLocale: false,
        redirectToDefaultLocale: false,
      },
    },
    integrations: [
      react(),
      sentry({
        telemetry: false,
        // A failed upload should cost readable stack traces, not the deploy.
        errorHandler: (error) => {
          console.warn('[sentry] source map upload failed:', error.message);
        },
        sourcemaps: sentryUploadsSourceMaps
          ? { filesToDeleteAfterUpload: ['dist/**/*.map'] }
          : { disable: true },
      }),
      sitemap({
        filter: (page) => {
          const pathname = normalizePathname(new URL(page).pathname);
          const localeMatch = localePrefixPattern ? pathname.match(localePrefixPattern) : null;
          if (localeMatch && !indexableLocales.includes(localeMatch[1])) return false;
          return !staticSitemapExcludedPaths.has(pathname);
        },
        serialize: (item) => {
          const pathname = normalizePathname(new URL(item.url, 'https://aipromptindex.io').pathname);
          const lastmod = routeLastmodMap.get(pathname);
          return lastmod ? { ...item, lastmod } : item;
        },
      }),
    ],
    vite: {
      plugins: [tailwindcss()],
      define: {
        // Comma-separated locales whose approval is valid against the current English sources.
        // src/lib/localization.ts splits this string; a locale missing here stays noindex.
        'import.meta.env.PUBLIC_LOCALIZATION_REVIEW_VALID_LOCALES': JSON.stringify(approvedLocales.join(',')),
        // Errors only: drop tracing and debug code from the Sentry bundle, which
        // is otherwise the bulk of its weight on every page. The integration's
        // own `bundleSizeOptimizations` option is documented for this but has no
        // measurable effect here; these are the flags the SDK actually reads.
        __SENTRY_DEBUG__: 'false',
        __SENTRY_TRACING__: 'false',
      },
      build: {
        target: 'es2019',
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                { name: 'fuse', test: /\/node_modules\/fuse\.js\// },
                { name: 'convex', test: /\/node_modules\/convex\// },
                { name: 'radix', test: /\/node_modules\/@radix-ui\/react-(dialog|select|tabs)\// },
              ],
            },
          },
        },
      },
    },
    build: {
      inlineStylesheets: 'auto',
    },
});
