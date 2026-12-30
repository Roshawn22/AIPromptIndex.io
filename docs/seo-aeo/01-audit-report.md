# AI Prompt Index — SEO, AEO & GEO Audit Report

- **Audit date:** December 29–30, 2026 (completed December 30, 2026 at ~01:15 AM PT)
- **Property:** `https://aipromptindex.io` (GitHub: `Roshawn22/AIPromptIndex.io`, base commit `7607889`)
- **Analytics properties audited (read-only):**
  - Google Search Console: `sc-domain:aipromptindex.io` (daily snapshot pulled Dec 29, 2026 at 07:05 AM PT)
  - GA4: property ID `531127884` (live measurement ID on site: `G-53KTDLTK3L`)
  - Bing Webmaster Tools API: `https://aipromptindex.io/` (pulled Dec 29, 2026 at 07:05 AM PT)
  - Ahrefs API v3 & Brand Radar: project `9646940` (daily Dec 29, 2026; weekly Dec 28, 2026)
  - OpenSEO MCP: `aipromptindex.io` (Dec 29, 2026)
- **Open PR overlap check:** PR #59 (`chore/skool-rebrand-roshawnbuildstech`, draft) modifies `src/components/global/Footer.astro` and `src/pages/contact.astro` for the Skool rebrand ("AI Freedom Lab" → "Roshawn Builds Tech"). This audit and PR leave both files untouched to avoid conflicts.

---

## 1. Executive Summary

AI Prompt Index has an unusually strong technical foundation for an Astro static site: all 177 prompt templates and their explanations render in initial no-JS HTML, crawler user-agents receive clean HTTP 200 responses with zero firewall challenges, internal link integrity is clean (0 broken links, 0 orphan English pages, max click depth 3), and machine-readable discovery endpoints (`/llms.txt`, `/llms-full.txt`, `/catalog.json`, `/openapi.json`, `/.well-known/*`, WebMCP) are already live.

Despite that foundation, organic search and AI assistant visibility are contracting and remain near zero:

- **Google Search Console (`sc-domain:aipromptindex.io`, refreshed Dec 1–28, 2026 vs. Nov 3–30, 2026):**
  - Clicks fell **-38.8%** (`165 → 101`; starting prompt benchmark Nov 29–Dec 26 was `108 clicks`, `9,951 impressions`, avg pos `28.4`).
  - Impressions fell **-15.5%** (`11,510 → 9,725`), CTR fell `1.43% → 1.04%`, and impression-weighted average position slipped `23.51 → 28.64`.
- **GA4 (`531127884`, Dec 1–28 vs. Nov 3–30, 2026):**
  - Organic Search sessions fell **-55.6%** (`239 → 106`); engaged sessions fell `154 → 52` (`64.4% → 49.1%`).
  - Bing organic sessions fell **-79.7%** (`74 → 15`).
  - AI assistant referral traffic is near zero: **1 session** from `chatgpt.com / ai-assistant` in the last 28 days (and 1 in the prior 28 days); **0 recorded sessions** from `perplexity.ai`, `claude.ai`, `gemini.google.com`, or `copilot.microsoft.com`.
- **Ahrefs Brand Radar (Dec 29, 2026, 5 tracked prompts across ChatGPT, Perplexity, Gemini):**
  - **0 brand impressions, 0 brand mentions, and 0 cited pages** across all 3 engines.
  - Notably, Perplexity retrieved `aipromptindex.io/prompts/ai-slop-remover/` in 1 candidate response (`responses: 1`, `cited_responses: 0`) but did not cite it in the final answer.
- **Off-site authority (Ahrefs, Dec 29, 2026):**
  - **Domain Rating (DR): 0.8.** While Ahrefs reports 323 live referring domains, nearly all are low-quality `.shop`/`.site` link-spam domains; only a handful of real editorial/directory profiles exist (AIToolIndex.io, SmartBizTools, GitHub, Chrome Web Store).

### Five Root Causes Driving the Gap

1. **Severe taxonomy duplication & internal cannibalization:** 24 exact 100%-identical collection page pairs — including five 3-way triplicates across `/tools/*`, `/best/*`, and `/prompts/{tool}/{category}/` — split authority and visibly cannibalize queries in GSC (e.g., `"ai writing prompts"` split 407 vs. 256 impressions between `/categories/writing/` and `/best/writing-prompts/`).
2. **Broken `www` subpath redirects:** `https://www.aipromptindex.io/` redirects `308` to apex, **but every subpath (`https://www.aipromptindex.io/prompts/`, `/about/`, `/tools/chatgpt/`, `/prompts/ai-slop-remover/`) serves HTTP 200** instead of redirecting.
3. **Near-zero third-party citations & brand-entity confusion:** A DR of 0.8 with almost no independent listicles, comparisons, Reddit discussions, or directory profiles leaves AI search engines with no third-party corroboration — compounded by split brand naming (`AI Prompt Index` vs. `AIPromptIndex` vs. `AIPromptIndex.io`) and direct name collision with competitor **The Prompt Index** (`thepromptindex.com`, which already triggers 45 impressions/28d on GSC).
4. **Pre-launch "Coming soon" HTML on `/extension/` and `/pro/`:** The Chrome extension is already published (`fllepjkecegcojnodiinfckancijblmp`, HTTP 200 on Chrome Web Store and confirmed by `/api/extension-status/`), yet initial no-JS HTML still tells crawlers and LLMs `"Coming soon to the Chrome Web Store"` and hides the install link inside `<template data-store-live>`, causing a **0.1153 desktop CLS** (failing Google's 0.10 threshold) when client JS swaps the CTA in.
5. **HTML payload bloat, weak internal linking to strategic assets, and GA4 measurement blind spots:** Astro island `props` serialization adds **373–417 KB** of raw JSON to initial HTML on `/`, `/prompts/`, `/prompt-builder/`, and `/compare/`; `/research/prompt-overlap/` and `/pro/` have only 2 internal in-links each; `/prompt-checker/` has 11; and deferring `gtag.js` up to 10 seconds contributes to `(not set)` landing-page attribution (`13` organic sessions in 28d) and likely undercounts fast AI-referral visits.

---

## 2. Measurement Snapshot (Refreshed Dec 29, 2026)

### 2.1 Google Search Console (`sc-domain:aipromptindex.io`)

| Window (UTC dates) | Pages w/ Imp | Clicks | Impressions | CTR | Weighted Avg Pos |
|---|---:|---:|---:|---:|---:|
| Last 7d (Dec 22–28, 2026) | 114 | 10 | 1,409 | 0.71% | 26.40 |
| **Last 28d (Dec 1–28, 2026)** | **178** | **101** | **9,725** | **1.04%** | **28.64** |
| Previous 28d (Nov 3–30, 2026) | 176 | 165 | 11,510 | 1.43% | 23.51 |
| Starting prompt benchmark (Nov 29–Dec 26, 2026) | n/a | 108 | 9,951 | 1.09% | 28.4 |
| Last 90d (Sep 30–Dec 28, 2026) | 225 | 475 | 33,139 | 1.43% | 24.49 |

*Note: GSC query-level totals (`37 clicks / 4,625 impressions` in last 28d) are lower than page-level totals (`101 clicks / 9,725 impressions`) due to Google's standard anonymized-query privacy filtering.*

#### Top Position 4–20 Strike-Zone Queries (Last 28d, ≥15 impressions)

| Query | Clicks | Impressions | CTR | Avg Pos | Primary Landing URL(s) |
|---|---:|---:|---:|---:|---|
| `stable diffusion prompts` | 1 | 86 | 1.16% | 14.6 | `/tools/stable-diffusion/` |
| `free chatgpt prompt` | 1 | 57 | 1.75% | 12.6 | `/tools/chatgpt/`, `/best/free-ai-prompts/` |
| `chatgpt free prompt` | 3 | 55 | 5.45% | 11.2 | `/tools/chatgpt/`, `/best/free-ai-prompts/` |
| `chatgpt prompts free` | 0 | 47 | 0.00% | 9.1 | `/tools/chatgpt/`, `/best/free-ai-prompts/` |
| `free prompts for chatgpt` | 0 | 47 | 0.00% | 9.1 | `/tools/chatgpt/`, `/best/free-ai-prompts/` |
| `dall-e prompts` | 0 | 46 | 0.00% | 19.2 | `/tools/dall-e/` (39i), `/best/dall-e-art-prompts/` (7i) |
| `free chatgpt prompts` | 0 | 43 | 0.00% | 9.7 | `/tools/chatgpt/`, `/best/free-ai-prompts/` |
| `stable diffusion prompt` | 0 | 30 | 0.00% | 14.6 | `/tools/stable-diffusion/` |
| `chatgpt prompt free` | 2 | 28 | 7.14% | 11.4 | `/tools/chatgpt/` |
| `chatgpt prompts` | 0 | 24 | 0.00% | 17.0 | `/tools/chatgpt/` |
| `free chat gpt prompts` | 1 | 23 | 4.35% | 7.0 | `/tools/chatgpt/` |
| `prompts for gemini` | 1 | 21 | 4.76% | 13.7 | `/tools/gemini/` |
| `best ai prompts free` | 4 | 17 | 23.53% | 16.8 | `/best/free-ai-prompts/` |
| `free chatgpt prompt templates` | 0 | 15 | 0.00% | 15.8 | `/tools/chatgpt/` |

#### High-Impression, Low-CTR Pages (Last 28d, ≥100 impressions & <2% CTR)

| Page | Clicks | Impressions | CTR | Avg Pos | Prev 28d Clicks / Pos |
|---|---:|---:|---:|---:|---|
| `/tools/chatgpt/` | 13 | 703 | 1.85% | 14.2 | 13c / pos 10.3 |
| `/best/best-ai-prompts/` | 0 | 593 | 0.00% | 30.0 | 14c / pos 26.4 |
| `/guides/remove-ai-slop-from-writing/` | 10 | 581 | 1.72% | 10.9 | 29c / pos 7.2 |
| `/categories/writing/` | 3 | 531 | 0.56% | 25.8 | 3c / pos 33.7 |
| `/tools/gemini/` | 4 | 368 | 1.09% | 17.0 | 9c / pos 10.7 |
| `/tools/stable-diffusion/` | 3 | 363 | 0.83% | 16.7 | 5c / pos 9.3 |
| `/best/seo-prompts/` | 0 | 362 | 0.00% | 36.6 | n/a |
| `/best/writing-prompts/` | 2 | 333 | 0.60% | 50.3 | 0c / pos 41.9 |
| `/guides/midjourney-prompt-guide/` | 0 | 323 | 0.00% | 49.5 | n/a |
| `/` (Homepage) | 5 | 318 | 1.57% | 39.1 | 9c / pos 38.3 |
| `/prompts/for/designers/` | 2 | 243 | 0.82% | 23.1 | 0c / pos 22.0 |
| `/best/copilot-prompts/` | 0 | 224 | 0.00% | 18.7 | n/a |
| `/best/gemini-prompts/` | 3 | 214 | 1.40% | 21.6 | 2c / pos 8.9 |
| `/categories/marketing/` | 0 | 204 | 0.00% | 55.1 | n/a |
| `/tools/dall-e/` | 0 | 180 | 0.00% | 18.9 | n/a |
| `/best/prompt-templates/` | 1 | 164 | 0.61% | 63.5 | 2c / pos 55.1 |
| `/tools/claude/` | 2 | 157 | 1.27% | 25.7 | 1c / pos 9.4 |

### 2.2 GA4 (`531127884` / live tag `G-53KTDLTK3L`)

- **Organic Search (Dec 1–28 vs. Nov 3–30):** `106` sessions vs. `239` (`-55.6%`); `52` engaged (`49.1%`) vs. `154` (`64.4%`); `115` key events vs. `194`.
- **All-Traffic Conversions (Dec 1–28 vs. Nov 3–30):** `867` `page_view` (vs. `1,170`), `237` `prompt_viewed` (vs. `404`), `37` `prompt_copied` across `19` sessions (vs. `51` across `21`), `7` `extension_cta_click`, `4` `prompt_submission_succeeded`, `1` `newsletter_cta_clicked` (`0` `newsletter_signup_success`).
- **Top Organic Converting Pages (Dec 1–28):** `/best/best-ai-prompts/` (4 sessions, 11 `prompt_copied`), `/prompts/ai-slop-remover/` (8 sessions, 7 `prompt_copied`), `/tools/gemini/` (5 sessions, 3 `prompt_copied`), `/tools/midjourney/` (2 sessions, 2 `prompt_copied`).
- **AI Referral Traffic (`ga4-referrals.json`):**
  - Dec 1–28: `chatgpt.com / ai-assistant` → `/` = **1 session** (1 engaged). `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com` = **0 sessions**.
  - Nov 3–30: `chatgpt.com / ai-assistant` = **1 session**. All other AI engines = **0 sessions**.
- **Top Geographic Demand (GSC Last 28d):** USA (`3,891` imp, `20` clicks), India (`561` imp, `8` clicks), Brazil (`476` imp, `3` clicks — validating the `/pt-BR/` pilot), UK (`459` imp, `1` click), Canada (`249` imp), Germany (`248` imp).

### 2.3 Bing Webmaster Tools, Ahrefs & OpenSEO

- **Bing Webmaster Tools:** Connected and active via API (`status: ok`, `173` daily traffic rows totaling `337` clicks / `55,933` impressions historically; last 7 days had `1` click / `240` impressions). Historical Bing query stats were polluted by automated spreadsheet-like queries referencing a competitor (`promptfluent.com`), though the repo's `bing-quality.mjs` filter shows `0` spreadsheet-like rows in the most recent two weeks (`1` click / `156` imp and `3` clicks / `128` imp of clean queries). `GetLinkCounts` returned `0` links. **Bing AI Performance Report:** Not exposed by the Bing Webmaster API; status is **unverified** (requires Bing Webmaster UI login).
- **Ahrefs (Dec 28–29, 2026):** DR `0.8`, `472` live backlinks across `323` referring domains (predominantly `.shop`/`.site` link spam; `0` broken backlinks; `bestByExternalLinks` has only 4 URLs with any external links). Site Audit (Dec 25, 2026): health score `100`, `0` errors, `217` URLs with warnings, `643` URLs with notices across `684` crawled URLs (warning/notice breakdown not exported in overview mode). Rank Tracker (26 tracked US desktop keywords): only 2 currently rank in top 100 (`stable diffusion prompts` pos 19, `free ai prompts` pos 30); **22 of 26 tracked keywords trigger Google AI Overviews**.
- **OpenSEO (Dec 29, 2026):** `69` organic keywords, estimated organic traffic `11`/mo.

---

## 3. Ranked Findings Table (Confirmed Problems vs. Hypotheses)

Priority ranks reflect expected combined SEO + AEO/GEO impact. **Confirmed** findings are directly verified in code, live HTTP responses, or analytics; **Hypotheses** are evidence-backed inferences requiring measurement or user validation.

| Rank | Status | Category | Issue | Evidence | Impact | Effort | Confidence | Recommended Fix |
|---|---|---|---|---|---|---|---|---|
| **P0-1** | Confirmed | Crawling / Canonicalization | **`www.aipromptindex.io/*` subpaths return HTTP 200 instead of redirecting to apex** | Live check Dec 30: `www/` → `308`, `www/sitemap-index.xml` → `308`, **but** `www/prompts/`, `www/about/`, `www/tools/chatgpt/`, `www/prompts/ai-slop-remover/` all return **HTTP 200** (canonical points to apex, but entire site is duplicated on `www`). Likely interaction between `vercel.json` `trailingSlash: true` and `source: "/:path*"` host redirect or Cloudflare edge rules. | High | Low | High | **Needs approval (redirect change):** Fix host-level `www` → apex `308`/`301` redirect in Cloudflare Redirect Rules (preferred, runs before Vercel static file matching) or verify Vercel domain-level redirect so all `www` paths redirect in 1 hop. |
| **P0-2** | Confirmed | Duplicates / Cannibalization | **24 exact 100%-identical collection duplicates (including five 3-way triplicates) + GSC cannibalization** | Built `dist/` ItemList audit shows 1.00 Jaccard overlap across 5 triplicates (`midjourney`, `stable-diffusion`, `dall-e`, `cursor`, `github-copilot` each duplicated across `/tools/*`, `/best/*`, and `/prompts/{tool}/{cat}/`), 8 two-way duplicates (`chatgpt`, `claude`, `gemini`, `coding`, `marketing`, `data-analysis`, `chatgpt/business`, `chatgpt/marketing`), plus `/best/chatgpt-cover-letter-prompts/` === `/best/resume-ai-prompts/`. Confirmed in GSC: `"ai writing prompts"` split 407i (`/categories/writing/`) vs. 256i (`/best/writing-prompts/`); `"dall-e prompts"` split across `/tools/dall-e/` vs. `/best/dall-e-art-prompts/`; `"best gemini prompts"` split across `/best/gemini-prompts/` vs. `/tools/gemini/`. | High | Medium | High | **Needs approval (URL/redirect/noindex policy):** Pick ONE canonical owner per intent (recommend `/tools/{tool}/` for tool hubs, `/categories/{cat}/` for category hubs, `/best/*` strictly for cross-cutting curated workflows/roundups) and 301-redirect or consolidate redundant 100%-overlap pages (especially the 5 tool×category single-category triplicates). |
| **P0-3** | Confirmed | Off-site / GEO | **Near-zero domain authority (DR 0.8), zero AI citations, and absence from cited third-party sources** | Ahrefs DR `0.8`; Brand Radar Dec 29: `0` brand mentions/impressions/citations across ChatGPT, Perplexity, Gemini; GA4 AI referrals = `1` session/28d. Meanwhile AI engines cite GitHub repos (`prompts.chat`), Reddit (`r/PromptEngineering`, `r/ChatGPTCoding`), PromptPal, Coursiv, OpenArt, Cloudless, and university/official guides (see `03-ai-visibility-baseline-and-outreach.md`). | High | High | High | Execute legitimate third-party distribution: list on AlternativeTo, SaaSHub, TAAFT, Futurepedia, Product Hunt; pitch original research (`/research/prompt-fields/`, `/research/prompt-overlap/`) to AI/data newsletters & blogs; earn authentic user reviews on Chrome Web Store without incentives; publish comparison/workflow resources authors want to cite. |
| **P0-4** | Confirmed | Brand / Entity GEO | **Brand name split (`AI Prompt Index` vs. `AIPromptIndex` vs. `AIPromptIndex.io`) + entity confusion with competitor "The Prompt Index"** | Codebase audit: `AIPromptIndex` (41×), `AI Prompt Index` (30×), `AIPromptIndex.io` (14×). Header, Chrome Web Store, README, and Research use `AI Prompt Index`; `BaseLayout` schema/OG/`<title>`, `/about/`, `/contact/`, `/llms.txt` use `AIPromptIndex`. GSC records 45 impressions/28d for `"the prompt index"` (`thepromptindex.com`, a direct competitor with its own Chrome extension & optimizer); web search already conflates the two brands. `Organization.sameAs` also includes sister site `aitoolindex.io` (wrong entity) while omitting Chrome Web Store and YouTube. | High | Low–Med | High | **Needs approval (brand name & copy):** Standardize primary name to **`AI Prompt Index`** across visible copy, `Organization.name`, `WebSite.name`, `og:site_name`, and `/llms.txt`; set `alternateName: ["AIPromptIndex", "AIPromptIndex.io"]`; fix `Organization.sameAs` to official AI Prompt Index profiles (GitHub, Chrome Web Store, YouTube, Skool after PR #59) and move `aitoolindex.io` out of `sameAs`. |
| **P0-5** | Confirmed | AEO / CWV | **`/extension/` and `/pro/` show "Coming soon" in initial no-JS HTML and trigger desktop CLS `0.1153`** | Chrome Web Store listing `fllepjkecegcojnodiinfckancijblmp` is LIVE (HTTP 200, confirmed by `/api/extension-status/`), yet `StoreAvailability.astro` renders `"Coming soon to the Chrome Web Store."` in static HTML and hides install links inside `<template data-store-live>`. Playwright desktop audit measured **CLS = 0.1153** (fails Google's ≤0.10 Good threshold) when JS swaps in the CTA. Also `/llms.txt` omits `/extension/` and `/pro/` completely! | High | Low | High | **Needs approval (copy + extension/pro tests):** Retire the pre-launch `StoreAvailability` swap now that the listing is live; render the live Chrome Web Store CTA directly in static HTML; add `/extension/` and `/pro/` to `/llms.txt` (and remove noindexed `/compare/` and `/prompt-of-the-day/` from `/llms.txt`). |
| **P1-1** | Confirmed | AEO / Content | **Perplexity retrieved `/prompts/ai-slop-remover/` without citing it; priority pages lack concise, answer-ready opening blocks & honest comparisons** | Brand Radar Dec 29 shows `aipromptindex.io/prompts/ai-slop-remover/` had `responses: 1, cited_responses: 0` on Perplexity while competitors (`cloudless.so`, `promptpal.app`, `hermes-ide.com`) were cited. Meanwhile `/guides/remove-ai-slop-from-writing/` dropped from 29 → 10 clicks (`pos 7.2 → 10.9`), `/prompts/ai-slop-remover/` dropped 27 → 15 clicks (`pos 4.9 → 8.0`), and `/best/best-ai-prompts/` dropped 14 → 0 clicks. Priority landing pages also lack "who this is / isn't for" comparisons, and 135/177 prompt pages rely on boilerplate auto-generated FAQs collapsed inside `<details>`. | High | Medium | Medium–High | **Needs approval (copy):** Apply drafted answer-first intro blocks, concise copy-quotable summaries, real GSC-driven FAQs, and honest comparisons (including who AI Prompt Index is *not* a good fit for) from `04-proposed-copy-drafts.md`. Prioritize `/prompts/ai-slop-remover/`, `/guides/remove-ai-slop-from-writing/`, `/tools/chatgpt/`, `/tools/gemini/`, `/tools/stable-diffusion/`, `/best/free-ai-prompts/`. |
| **P1-2** | Confirmed | Performance / Crawl Budget | **Massive HTML bloat (433–471 KB) from Astro island `props` JSON serialization + 280 KB JS on every page** | Live no-JS HTML sizes: `/` = `433.1 KB` (`373.3 KB` `props`), `/prompts/` = `456.9 KB` (`373.4 KB` `props`), `/prompt-builder/` = `466.1 KB` (`416.7 KB` `props`), `/compare/` = `471.4 KB` (`416.0 KB` `props`). Every page (even `/about/` and `/research/prompt-fields/`) also loads ~280 KB JS / 42–55 requests (mainly React/Clerk/Sentry/motion chunks from `AuthButtons client:load` in `Header.astro`). | Medium–High | Medium | High | Keep initial 8 SSR prompt cards in HTML + `<details class="all-links">` links for crawlers, but lazy-fetch `/search-index.json` or `/catalog.json` on client interaction instead of embedding all 177 full prompts inside inline `props="..."`. Defer `AuthButtons` hydration (`client:idle` or interaction) on read-only pages. |
| **P1-3** | Confirmed | Internal Linking | **Strategic pages are severely under-linked (`/research/prompt-overlap/`: 2 in-links; `/pro/`: 2; `/prompt-checker/`: 11) while query URL `/prompts/?saved=1` gets 464 internal links** | `dist/` link graph: `/research/prompt-overlap/` is linked only from `/research/prompt-fields/` and itself; `/pro/` only from `/` and `/extension/`; `/prompt-checker/` is absent from Header and Footer despite directly answering a tracked Brand Radar prompt. Meanwhile `<a href="/prompts/?saved=1">` is emitted on all 286 pages (Footer) + all 177 prompt headers (464 total), and `/compare/?left={slug}` is emitted on all 177 prompt pages. | Medium–High | Low | High | **Needs approval (UI/nav changes; coordinate Footer with PR #59):** Add `/prompt-checker/`, `/research/prompt-overlap/`, and `/pro/` to navigation/footer/about/guides; switch `/prompts/?saved=1` links to client-side fragment/button or `rel="nofollow"` so crawlers don't waste crawl budget on query variants. |
| **P1-4** | Confirmed | Duplicates / Thin Content | **3 same-tool near-duplicate prompt pairs + 13 thin collections (≤5 prompts) + 3 high-overlap audience pages (73–76% Jaccard)** | Prompt catalog audit found 3 true near-duplicates on the same tool & category (`architectural-visualization-prompt` vs. `mj-architecture-visualizer`; `customer-survey-analyzer` vs. `survey-results-analyzer`; `chart-type-recommender` vs. `data-visualization-recommender`), 6 tool×category pages with only 3 prompts each, and `/prompts/for/marketers/`, `/small-business/`, `/entrepreneurs/` sharing 66–68 prompts (73–76% Jaccard). | Medium | Medium | High | **Needs approval (consolidate/noindex/redirect):** Merge each of the 3 duplicate prompt pairs into the stronger slug with a 301 redirect; consolidate or noindex 3-prompt tool×category pages; tighten audience curation for marketers/small-business/entrepreneurs so each has a distinct top-10 prompt set. |
| **P1-5** | Confirmed | E-E-A-T / Trust | **`/about/` lacks founder attribution, editorial process, research/extension mentions, and affiliate/referral disclosure** | `src/pages/about.astro` omits Roshawn Franklin (who is credited on blog posts, guides, and README), omits any editorial review criteria, omits `/extension/`, `/prompt-checker/`, and `/research/*`, and provides no disclosure for `?ref=aipromptindex` outbound tool links marked `rel="sponsored"` across `tools.json` / `PromptEditor.tsx`. `Organization` JSON-LD also lacks `founder`. | Medium | Low | High | **Needs approval (copy):** Apply drafted `/about/` refresh in `04-proposed-copy-drafts.md` and add `founder` (`Person`: Roshawn Franklin) to `Organization` JSON-LD. Keep existing `rel="sponsored"` attributes intact (`REVIEW.md`). |
| **P1-6** | Confirmed | Measurement | **10-second GA4 script deferral likely drops fast organic/AI bounces and produces `(not set)` landing pages** | `BaseLayout.astro` delays loading `gtag.js` until user interaction or a `10,000ms` timer. In GA4 Dec 1–28, `(not set)` was the #1 organic "landing page" (`13` sessions, `0` engaged — 12.3% of all organic sessions!). Additionally, `scripts/seo/referrals.mjs` misses newer AI referrers (`grok.com`, `meta.ai`, `deepseek.com`, `you.com`, `poe.com`, bare `claude`/`copilot`). | Medium | Low | Medium–High | **Hypothesis (traffic impact) / Confirmed (code):** Reduce GA4 fallback timer from `10000ms` to `2500–3000ms` (or `requestIdleCallback` right after `load` event) to preserve CWV while capturing short visits; expand `referrals.mjs` source list when approved. |
| **P2-1** | Confirmed | Technical SEO / Schema | **Missing `BreadcrumbList` on `/extension/` & `/pro/`; invalid `hreflang` on `noindex` pages; disconnected `Organization` nodes & missing `publishedTime` on research pages** | `dist/` audit: `/extension/` and `/pro/` are the only 2 indexable non-home pages without `BreadcrumbList`; `/compare/`, `/prompt-of-the-day/`, `/404/` emit `<link rel="alternate" hreflang="en">` + `x-default` despite `noindex`; `/research/prompt-fields/` and `/research/prompt-overlap/` create inline `Organization` nodes instead of referencing `#organization` `@id` and omit `publishedTime` on `<BaseLayout>`. | Medium | Low | High | **Fixed safely in this draft PR** (zero customer-facing copy, URL, redirect, or crawler-policy changes). |
| **P2-2** | Confirmed | Sitemap | **64 of 291 sitemap URLs lack `<lastmod>`; 124/177 prompts lack `lastUpdated`; `/best/data-analysis-prompts/` says "Eleven prompts" for 12 prompts** | Live `sitemap-0.xml` has `227` URLs with `<lastmod>` and `64` without (including all `/tools/*`, `/categories/*`, `/extension/`, `/pro/`, `/prompt-builder/`, `/prompt-checker/`, `/about/`, `/contact/`, `/privacy/`). `src/data/seo/bestof-pages.json` says "Eleven prompts" while rendering 12. Also 8 prompt files contain 2023–2025 date examples and 2 prompts (`book-cover-designer`, `fashion-design-concept`) lack `exampleOutput`. | Low–Med | Low | High | Populate `astro.config.mjs` `routeLastmodMap` for `/tools/*` and `/categories/*` from the max `lastUpdated`/`dateAdded` of their member prompts (only genuine content dates, never build timestamps) and recorded `page-dates.json` / editorial edit dates for static pages. Fix the "Eleven" → "Twelve" copy after approval. |
| **P2-3** | Confirmed | Crawling / Link Equity | **`/compare/` and `/prompt-of-the-day/` use `noindex, nofollow` instead of `noindex, follow`** | `BaseLayout.astro` hardcodes `noindex, nofollow` whenever `noindex={true}`. `/compare/` (linked from all 177 prompts) and `/prompt-of-the-day/` (linked from Footer & Listing headers) block PageRank/link discovery through those pages. Note: `guard-localization-pilot.mjs` explicitly requires `noindex, nofollow` on *unapproved* localized pages. | Low–Med | Low | High | **Needs approval (crawler-policy change):** Add an optional `followOnNoindex` prop (or default non-404/non-draft utility pages like `/compare/` and `/prompt-of-the-day/` to `noindex, follow`) while keeping unapproved i18n pilot pages at `noindex, nofollow` to satisfy `guard-localization-pilot.mjs`. |
| **P2-4** | Confirmed | Schema / Metadata | **`Organization.logo` uses SVG (`/favicon.svg`); `HowTo` JSON-LD is deprecated for Google rich results; `tools.json` still links to `chat.openai.com`** | `BaseLayout.astro` sets `Organization.logo.url` to `/favicon.svg` (a raster PNG ≥112×112 is safer across search & AI parsers); `prompts/[slug].astro` emits `HowTo` schema (harmless semantically, but Google retired HowTo rich results in 2023); `tools.json` uses `https://chat.openai.com/?ref=aipromptindex` (redirects to `chatgpt.com`). | Low | Low | High | Create a crisp `512×512` PNG logo asset and point `Organization.logo` to it (keeping `/favicon.svg` as browser favicon); update `chat.openai.com` → `chatgpt.com` once approved. |
| **P2-5** | Confirmed | On-Page / Images | **Decorative `/favicon.svg` `<img>` lacks descriptive alt or `aria-hidden` context; extension screenshots served as unoptimized 760px PNGs (~67–89 KB each)** | Playwright audit: `/favicon.svg` rendered at 25×25 with `alt=""` (acceptable if decorative, verify `aria-hidden`); `/images/extension/library.png` (760×1208, 67.3 KB) displayed at 329×523 on mobile (2.3× oversize; PNG instead of WebP/AVIF). | Low | Low | High | Convert extension screenshots to WebP/AVIF with `srcset`/`sizes` (`1x` and `2x`) to cut ~60% image weight on `/extension/`. |
| **P3-1** | Hypothesis | Ranking Drop Diagnosis | **Nov → Dec click drop (-38.8% GSC, -79.7% Bing) may combine holiday seasonality with cannibalization + unrefreshed top pages** | Clicks fell sharpest on `/guides/remove-ai-slop-from-writing/` (`29 → 10`), `/prompts/ai-slop-remover/` (`27 → 15`), `/best/best-ai-prompts/` (`14 → 0`), and `/tools/gemini/` (`9 → 4`) during December. Work/B2B AI prompt queries typically dip in late December, but average position *also* slipped (`23.5 → 28.6` overall, `4.9 → 8.0` on `ai-slop-remover`, `12.4 → 23.4` on `free-ai-prompts`), indicating competitive erosion rather than pure seasonality. | High (diagnostic) | Low | Medium | Track weekly post-holiday recovery in January 2027 (see `06-playbook-and-weekly-tracking-plan.md`); prioritize refreshing the 4 declining pages first and measure 2 consecutive weekly runs before calling wins. |

---

## 4. Project-Specific Checks

### 4.1 Prompt Text & Explanation in Initial HTML (No-JS)
- **PASS.** Tested live without JavaScript across representative prompt detail pages (`/prompts/meeting-agenda-facilitator/`, `/prompts/ai-slop-remover/`, `/prompts/cursor-test-writer/`):
  - Full verbatim prompt text is server-rendered inside `<pre class="code">` in initial HTML (not hidden behind a copy button or client fetch).
  - Variable descriptions & examples, "About This Prompt" explanation, and "Tips for Best Results" are all rendered visibly in initial HTML.
  - *Caveat:* `Example Output` and `Frequently Asked Questions` are rendered in initial HTML inside collapsed `<details>` elements (indexed by Googlebot and readable in raw HTML, though visually collapsed).
  - *Exception on listing pages:* On `/` and `/prompts/`, `<PromptFilter>` renders only the first 8 prompt cards directly; however, `<Listing.astro>` renders all remaining prompt links inside `<details class="all-links">` on `/prompts/`, `/tools/*`, `/categories/*`, `/best/*`, `/prompts/for/*`, and `/prompts/{tool}/{category}/`, so every prompt page has 7–9+ internal in-links and crawl depth ≤ 2.

### 4.2 Near-Duplicate Prompts, Category/Tag/Pagination & Search URLs
- **Near-duplicate individual prompts (3 high-confidence same-tool duplicates to consolidate with approval):**
  1. `architectural-visualization-prompt` vs. `mj-architecture-visualizer` (both `midjourney` / `image-generation`, 8 virtually identical variables).
  2. `customer-survey-analyzer` vs. `survey-results-analyzer` (both `claude` / `data-analysis`).
  3. `chart-type-recommender` vs. `data-visualization-recommender` (both `gemini` / `data-analysis`).
  - *Sibling pairs to differentiate (keep both, clarify angle):* `dashboard-design-prompt` (Gemini) vs. `data-dashboard-layout-planner` (ChatGPT) vs. `kpi-dashboard-designer` (Gemini); `content-calendar-generator` (ChatGPT) vs. `social-media-content-calendar` (Gemini); `cover-letter-customizer` (ChatGPT) vs. `resume-cover-letter-writer` (Gemini); `resume-achievement-rewriter` (Claude) vs. `resume-rewriter-ats-optimized` (ChatGPT).
- **Exact 100%-overlap collection/taxonomy pages (24 exact duplicate pairs across 82 listing pages):**
  - **5 three-way triplicates (100% identical prompt sets):**
    - `midjourney` (9 prompts): `/tools/midjourney/` === `/best/midjourney-prompts/` === `/prompts/midjourney/image-generation/`
    - `stable-diffusion` (8 prompts): `/tools/stable-diffusion/` === `/best/stable-diffusion-prompts/` === `/prompts/stable-diffusion/image-generation/`
    - `dall-e` (9 prompts): `/tools/dall-e/` === `/best/dall-e-art-prompts/` === `/prompts/dall-e/image-generation/`
    - `cursor` (12 prompts): `/tools/cursor/` === `/best/cursor-ai-prompts/` === `/prompts/cursor/coding/`
    - `github-copilot` (12 prompts): `/tools/github-copilot/` === `/best/copilot-prompts/` === `/prompts/github-copilot/coding/`
  - **8 two-way 100% duplicates:**
    - `/tools/chatgpt/` === `/best/chatgpt-prompts/` (53)
    - `/tools/claude/` === `/best/claude-prompts/` (48)
    - `/tools/gemini/` === `/best/gemini-prompts/` (26)
    - `/categories/coding/` === `/best/coding-prompts/` (30)
    - `/categories/marketing/` === `/best/marketing-prompts/` (16)
    - `/categories/data-analysis/` === `/best/data-analysis-prompts/` (12)
    - `/best/chatgpt-business-prompts/` === `/prompts/chatgpt/business/` (8)
    - `/best/chatgpt-marketing-prompts/` === `/prompts/chatgpt/marketing/` (8)
  - **1 two-way roundup duplicate:** `/best/chatgpt-cover-letter-prompts/` === `/best/resume-ai-prompts/` (same 4 prompts).
  - **Thin collections (3 prompts each):** `/prompts/chatgpt/coding/`, `/prompts/chatgpt/creative/`, `/prompts/chatgpt/data-analysis/`, `/prompts/claude/coding/`, `/prompts/claude/creative/`, `/prompts/gemini/marketing/`.
- **Tag pages:** None exist (tags render as plain text chips, not indexable archive pages — good, prevents tag bloat!).
- **Pagination & search-result URLs:** Pagination uses client-side `?page=N` via `history.replaceState` with canonical pointing to the base URL (no `?page=` URLs in sitemap). Search/filter URLs (`/prompts/?q=...`, `/prompts/?saved=1`, `/prompts/?category=...`) return HTTP 200 with canonical `https://aipromptindex.io/prompts/` and `index, follow`. No query URLs exist in `sitemap-0.xml`, and `guard-indexing-regressions.mjs` already blocks `/prompts/?type=` and `/prompts/?category=` links. However, `/prompts/?saved=1` is still linked internally **464 times** (Footer + PromptDetail), and `/compare/?left=*` is linked **177 times**.

### 4.3 Brand Name Consistency (`AI Prompt Index` vs. `AIPromptIndex`)
- **Current split across `src/`, `public/`, and `README.md`:** `AIPromptIndex` (41 occurrences), `AI Prompt Index` (30 occurrences), `AIPromptIndex.io` (14 occurrences).
  - Uses **`AI Prompt Index`**: Site header logo, Chrome Web Store listing, `/extension/`, `/pro/`, `README.md`, both original Research pages (`/research/prompt-fields/`, `/research/prompt-overlap/`), and Ahrefs Brand Radar target name.
  - Uses **`AIPromptIndex`**: `<title>` suffix (`| AIPromptIndex`, enforced by `scripts/localization/seo-limits.mjs` & `guard-indexing-regressions.mjs`), `Organization.name`, `WebSite.name`, `og:site_name`, `/about/`, `/contact/`, `/llms.txt`, `/robots.txt`, RSS feed title.
- **Recommended primary brand name for Roshawn's review:** **`AI Prompt Index`**
  - *Why:* Matches natural speech and conversational AI queries (`"Is AI Prompt Index free?"`), matches the site header, Chrome Web Store, GitHub README, and research citations, and improves human readability. Keep `["AIPromptIndex", "AIPromptIndex.io"]` in `Organization.alternateName` and `WebSite.alternateName` so search/AI entity graphs map every variant to the same `@id`.
  - *Title-budget note:* Changing the `<title>` suffix from `| AIPromptIndex` (16 chars) to `| AI Prompt Index` (18 chars, +2 chars) would push **49 of 286 pages** past the 60-character `SEO_TITLE_MAX` guard. Roshawn can choose either: (A) keep `| AIPromptIndex` solely in `<title>` while standardizing everything else to `AI Prompt Index`, or (B) adopt `| AI Prompt Index` everywhere and shorten those 49 titles by 2+ characters.

### 4.4 Original Research & Dataset Links (Citation Magnet Audit)
- AI Prompt Index already has **two strong, reproducible, cite-worthy original studies** — a rare asset in this niche:
  1. `/research/prompt-fields/` (*Inside 177 AI prompt templates*, Dec 19, 2026) — includes CSV/JSON downloads, PNG chart, Colab/GitHub notebook, `Dataset` JSON-LD, and **286 internal in-links** (linked in global Footer).
  2. `/research/prompt-overlap/` (*How often do prompts share a field?*, Dec 22, 2026) — includes 15,576-pair analysis, Python script (`compare.py`), classroom teaching kit PDFs, BibTeX/RIS citations, `Article` JSON-LD — **but has only 2 internal in-links** (only from `/research/prompt-fields/` and itself)!
- Neither study is linked from `/about/`, the homepage editorial cards, or prompt-engineering guides (like `/guides/prompt-engineering-101/`), and neither has external backlinks yet in Ahrefs `bestByExternalLinks`. Adding prominent internal links (e.g., a "Research & Datasets" link or hub from `/about/`, guides, and Footer) and pitching both studies to data/AI journalism outlets (Data Is Plural, FlowingData, AI newsletters) is one of the highest-leverage link/citation plays available.

---

## 5. Checks That Passed

| Area | Passed Checks & Evidence |
|---|---|
| **Robots.txt & AI Crawlers** | `/robots.txt` (HTTP 200) explicitly allows `Googlebot`/`Bingbot` (via `*`), `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot-Extended`, `Amazonbot`, `Meta-ExternalAgent`, `MistralAI-User`, `DuckAssistBot`, `cohere-ai`, `YouBot`; blocks `Bytespider` and `CCBot`; references `https://aipromptindex.io/sitemap-index.xml`; distinguishes search/citation crawlers clearly while keeping private/API paths (`/api/`) disallowed (and Convex/Clerk auth protects private data, not robots.txt). |
| **Live Crawler Access** | All 12 tested user-agents (Chrome, Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended) received identical HTTP 200 responses with zero Cloudflare CAPTCHA/JS challenges on `/` and `/prompts/ai-slop-remover/`. |
| **HTTPS & Trailing Slashes** | `http://aipromptindex.io/` → `308` HTTPS; non-trailing-slash paths (`/prompts`, `/tools/chatgpt`, `/about`) → `308` trailing-slash canonical; HSTS `max-age=63072000; includeSubDomains; preload` present. |
| **404 Handling** | Non-existent URLs (`/this-page-does-not-exist-404-test/`) and `/404/` both return true HTTP 404 (no soft-404s) with `noindex, nofollow`. |
| **XML Sitemap Hygiene** | `sitemap-index.xml` → `sitemap-0.xml` (HTTP 200, 291 live URLs including 8 approved `/pt-BR/` pages). Zero query-parameter URLs, zero non-trailing-slash URLs, zero noindex URLs in sitemap, zero indexable English URLs missing from sitemap. |
| **Titles, Meta Descriptions & Headings** | Across all 286 built HTML files: 0 missing/duplicate titles, 0 titles >60 chars (decoded), 0 missing/duplicate meta descriptions, 0 descriptions >160 chars, exactly 1 `<h1>` on every page, 0 heading-level skips, 0 missing `alt` attributes, valid `<html lang="...">` on every page (`en` / `pt-BR`). |
| **Open Graph & Twitter Cards** | Present on all pages with matching `1200×630` PNG images (`og-default.png` 45 KB, `prompt-fields-2026-12-19.png` 68.6 KB — exact dimensions match `og:image:width`/`height`). |
| **Reciprocal Hreflang (Approved Pilot)** | Live `/` ↔ `/pt-BR/` and `/best/free-ai-prompts/` ↔ `/pt-BR/best/free-ai-prompts/` emit exact reciprocal `en`, `pt-BR`, and `x-default` hreflang links; unapproved `/de/` is not built in production (404) and guarded by `guard-localization-pilot.mjs`. |
| **Internal Link Integrity** | 0 broken internal links, 0 non-trailing-slash internal links, 0 orphan English pages, max crawl depth 3 (283/286 pages at depth ≤2). |
| **Lab Core Web Vitals (Except `/extension/`)** | Playwright lab audit (mobile 390×844 & desktop 1440×900): fast TTFB (`129–222 ms`), FCP (`196–380 ms`), LCP (`212–392 ms`), TBT `0 ms` (`0` long tasks), CLS `0.0000–0.0009` on all tested pages except `/extension/` desktop (`0.1153`), and `overflowX = false` (clean mobile layout) across every tested page. |
| **JSON-LD Syntax & Schema Variety** | Zero invalid JSON-LD blocks across all 286 built pages; rich coverage across `Organization`, `WebSite`, `WebPage`, `DataCatalog`, `Dataset`, `CollectionPage`, `ItemList`, `BreadcrumbList`, `CreativeWork`, `Article`, `BlogPosting`, `WebApplication`, and `FAQPage`. Zero fake ratings or fabricated reviews. |
| **Agent/Machine Discovery** | `/llms.txt`, `/llms-full.txt`, `/catalog.json`, `/search-index.json`, `/openapi.json`, `/.well-known/api-catalog`, `/.well-known/ucp`, `/.well-known/agent-skills/index.json`, `/.well-known/mcp/server-card.json` all return HTTP 200 with valid JSON/text and CORS `*`. |
| **Visible Dates & Author on Editorial** | All 4 guides and 3 blog posts display author (`Roshawn Franklin`), publication date, and updated date (where updated), plus `Article`/`BlogPosting` schema with `Person` author. |

---

## 6. Checks That Couldn't Be Completed & Platform-Controlled / N/A Items

| Check | Status | Explanation |
|---|---|---|
| **Google Business Profile / Local SEO** | **Not Applicable** | AI Prompt Index is a global online prompt library and Chrome extension with no physical storefront or local service area. |
| **Google FAQ Rich Results Eligibility** | **Platform-Controlled (N/A to promise)** | Google restricts FAQ rich results primarily to authoritative government and health sites. FAQ markup is kept only where it accurately reflects visible page Q&As to help machine parsing/AEO — never promised as a rich result. |
| **Verified Crawler Server/WAF Logs** | **Could Not Complete** | Lightweight HTTP requests with spoofed crawler User-Agents confirmed no UA-based blocks, but cannot prove how Cloudflare/Vercel treats *IP-verified* Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, or PerplexityBot. Confirm in Cloudflare Security Events / Vercel logs. |
| **GSC URL Inspection API & Generative AI Reporting** | **Could Not Complete** | `GOOGLE_SERVICE_ACCOUNT_JSON` lives only in GitHub Actions secrets, and `pull-gsc.mjs` queries Search Analytics (`webmasters.readonly`), not the URL Inspection API. Inspect priority URLs (`/`, `/prompts/ai-slop-remover/`, `/tools/chatgpt/`, `/extension/`, `/research/prompt-fields/`, `/research/prompt-overlap/`) and check any AI Overviews/AI Mode reporting directly in the Google Search Console UI. |
| **Bing Webmaster Tools AI Performance Report** | **Unverified** | The Bing Webmaster API (`pull-bing.mjs`) is connected and healthy, but Microsoft does not expose the Bing AI Performance Report through that API. Check manually in the Bing Webmaster Tools web UI. |
| **Preview-Domain Indexing Check (`*.vercel.app`)** | **Platform-Controlled / Partially Verified** | Vercel automatically injects `X-Robots-Tag: noindex` on `*.vercel.app` preview deployments by default; production `aipromptindex.io` has no `X-Robots-Tag` header. Confirm in Vercel project settings that preview indexing protection remains enabled. |
| **Full 3×3 Multi-Engine AI Visibility Baseline (ChatGPT, Claude, Perplexity)** | **Not Run (Awaiting Approval)** | Running 12 money prompts × 3 runs × 3 engines (108 AI runs) requires either manual free-tier execution or paid API credits. Per audit rules, no paid AI APIs were called. Already-paid Ahrefs Brand Radar data (Dec 29, 2026) and labeled web-search proxies are documented in `03-ai-visibility-baseline-and-outreach.md`, along with a full cost estimate. |
| **CrUX Field Core Web Vitals** | **Unavailable (Low Traffic)** | Site organic volume (`~106` organic sessions/28d) is below Chrome User Experience Report (CrUX) origin/URL thresholds; lab Playwright measurements were used instead. |
| **Ahrefs Site Audit Warning/Notice Detail List** | **Partially Available** | Weekly `ahrefs-site-audit.json` ran in `overview` mode (0 errors, 217 URLs with warnings, 643 URLs with notices) without pulling per-issue rows to conserve API units. Inspect issue breakdown inside the Ahrefs Site Audit UI (`project 9646940`) for free. |
| **GA4 Data Stream → Property Mapping Verification** | **Partially Verified** | Live HTML serves `G-53KTDLTK3L` and GA4 property `531127884` records matching custom site events (`prompt_copied`, `slop_remover_copy`, `extension_cta_click`, etc.), strongly confirming alignment; direct GA4 Admin API stream lookup was not queried. |

---

## 7. Safe Technical Fixes Included in This Draft PR

Only unambiguous, zero-copy-change, zero-URL/redirect/crawler-policy-change fixes were implemented:

1. **`src/pages/extension.astro`:** Added `breadcrumbs` prop (`Home` → `Chrome Extension`) so `/extension/` emits `BreadcrumbList` JSON-LD matching the rest of the site.
2. **`src/pages/pro.astro`:** Added `breadcrumbs` prop (`Home` → `Pro`) so `/pro/` emits `BreadcrumbList` JSON-LD.
3. **`src/layouts/BaseLayout.astro`:** Suppressed `<link rel="alternate" hreflang="...">` emission when `noindex` is `true` so noindexed pages (`/compare/`, `/prompt-of-the-day/`, `/404/`) do not advertise invalid `hreflang` alternates. Indexable English and localized pages are unchanged.
4. **`src/pages/research/prompt-fields/index.astro` & `src/pages/research/prompt-overlap/index.astro`:** Added `publishedTime` (`2026-12-19` / `2026-12-22`) to `<BaseLayout>` so `WebPage` JSON-LD includes accurate `datePublished`/`dateModified`, and linked `Dataset.creator` / `Article.author` to the canonical site-wide `#organization` `@id` instead of creating disconnected duplicate Organization nodes.

---

## 8. Decisions Needed From Roshawn Before Phase 2

1. **Primary brand name:** Confirm **`AI Prompt Index`** as the primary brand name (with `["AIPromptIndex", "AIPromptIndex.io"]` as `alternateName`), and decide whether `<title>` suffixes should stay `| AIPromptIndex` (keeps all 286 pages ≤60 chars) or switch to `| AI Prompt Index` (requires trimming 49 titles by 2+ chars).
2. **`www` subpath redirect fix (`P0-1`):** Approve fixing the `www.aipromptindex.io/*` HTTP 200 duplication via Cloudflare Redirect Rule or `vercel.json` redirect update.
3. **Collection & near-duplicate prompt consolidation (`P0-2`, `P1-4`):** Approve a consolidation/redirect plan for the 24 exact 100%-overlap collection pairs (starting with the 5 single-category tool×category triplicates), the 3 same-tool near-duplicate prompt pairs, and 3-prompt thin tool×category pages.
4. **Retire `/extension/` & `/pro/` pre-launch "Coming soon" guard (`P0-5`):** Approve rendering the live Chrome Web Store CTA directly in static HTML (fixing no-JS AEO visibility + desktop `0.1153` CLS) and updating `scripts/pro.test.mjs` / `llms.txt` accordingly.
5. **Copy & crawler-policy approvals:** Review drafted copy in `docs/seo-aeo/04-proposed-copy-drafts.md`, approve switching utility pages (`/compare/`, `/prompt-of-the-day/`) to `noindex, follow`, approve reducing GA4's 10s deferral timer, and decide whether to run the full 3×3 AI visibility baseline (manual free run vs. API budget in `06-playbook-and-weekly-tracking-plan.md`).
