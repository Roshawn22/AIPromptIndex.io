# SEO, AEO & GEO Experiment Log

*All dates and times recorded in Pacific Time (PT).*

## Rules for Counting a Win
1. Record the baseline **before** shipping any change (GSC 28-day window, GA4 organic & AI referrals, and AI visibility run score).
2. Run weekly evaluations comparing each run against the prior week.
3. **Count a change as a win ONLY if the improvement holds for two consecutive weekly runs.**
4. Once confirmed across two consecutive runs, add the verified lesson to `06-playbook-and-weekly-tracking-plan.md`. If an experiment is neutral or regresses across two runs, document the negative result too so we don't repeat it.

---

## Experiment Log Template

Copy a new row/block for each approved change:

```markdown
### EXP-XXX: <Short imperative experiment title>
- **Status:** Proposed | Active | Confirmed Win (2/2 runs) | Reverted | Inconclusive
- **Date shipped (PT):** YYYY-MM-DD HH:MM PT
- **PR / Commit:** #<num> (`<sha>`)
- **Change made:** <Exact files, URLs, or off-site actions changed>
- **Hypothesis:** If we <change>, then <metric/citation/rank> will improve because <mechanism>.
- **Affected money prompts & URLs:**
  - Money prompts: `Q#`, `B#`
  - URLs: `/.../`
- **Baseline (pre-change, PT date):**
  - GSC (28d): `<clicks>` clicks, `<impressions>` imp, `<ctr>`% CTR, avg pos `<pos>`
  - GA4 (28d): `<sessions>` organic sessions, `<ai_sessions>` AI referral sessions, `<copies>` `prompt_copied`
  - AI Visibility (3×3 or Brand Radar): `<mentions>/<runs>` mentions, `<citations>/<runs>` citations
- **Weekly Run +1 (YYYY-MM-DD PT):** <metrics & delta vs. baseline>
- **Weekly Run +2 (YYYY-MM-DD PT):** <metrics & delta vs. Run +1 and baseline>
- **Two-Run Verdict:** Pending | Confirmed Win | Neutral | Regression
- **Lesson for Playbook:** <1–2 sentences promoted to `06-playbook-and-weekly-tracking-plan.md` only after 2 consecutive confirming runs>
```

---

## Active & Proposed Experiments

### EXP-001: Safe Technical SEO Schema & Hreflang Hygiene (Draft PR #60)
- **Status:** Shipped in Draft PR #60 (unmerged — awaiting review)
- **Date opened (PT):** 2026-12-30 ~01:15 AM PT
- **PR / Commit:** PR #60 (`docs/seo-aeo-geo-audit`)
- **Change made:** Added `BreadcrumbList` JSON-LD to `/extension/` and `/pro/`; suppressed invalid `hreflang` tags on `noindex` pages (`/compare/`, `/prompt-of-the-day/`, `/404/`); linked `#organization` `@id` and added `publishedTime` on `/research/prompt-fields/` and `/research/prompt-overlap/`.
- **Hypothesis:** Removing invalid `hreflang` on noindexed pages and unifying entity `@id` nodes across research datasets eliminates crawl/schema warnings and clarifies entity attribution without affecting rankings negatively.
- **Affected money prompts & URLs:** `Q6`, `B1`, `B2`; `/extension/`, `/pro/`, `/compare/`, `/prompt-of-the-day/`, `/research/prompt-fields/`, `/research/prompt-overlap/`.
- **Baseline (2026-12-29 07:05 AM PT):** Ahrefs Site Audit: 0 errors, 217 URLs with warnings, 643 URLs with notices; GSC 28d total: 101 clicks, 9,725 imp, avg pos 28.64.
- **Weekly Run +1:** Pending merge.
- **Weekly Run +2:** Pending merge.
- **Two-Run Verdict:** Pending.

### EXP-002: Fix `www.aipromptindex.io/*` Subpath HTTP 200 Duplication
- **Status:** Proposed — awaiting Roshawn's approval (redirect change)
- **Change made:** Redirect all `https://www.aipromptindex.io/*` paths (including trailing-slash subpaths) with a single `308`/`301` hop to `https://aipromptindex.io/*` at Cloudflare/Vercel edge.
- **Hypothesis:** Eliminating live `200` duplicate responses on `www` subpaths consolidates crawl equity and prevents split indexing between `www` and apex.
- **Affected money prompts & URLs:** Site-wide (`Q1–Q10`, `B1–B2`).
- **Baseline (2026-12-30 01:00 AM PT):** `www/prompts/`, `www/about/`, `www/tools/chatgpt/`, `www/prompts/ai-slop-remover/` all return HTTP `200`.

### EXP-003: Retire Pre-Launch "Coming Soon" Banner on `/extension/` & `/pro/` + Update `/llms.txt`
- **Status:** Proposed — awaiting Roshawn's approval (copy + extension tests)
- **Change made:** Render live Chrome Web Store CTA directly in static HTML on `/extension/` and `/pro/` (removing `data-store-preview` "Coming soon" text and `<template data-store-live>` client swap), and add `/extension/` and `/pro/` to `/llms.txt`.
- **Hypothesis:** Eliminating client-side CTA injection will reduce `/extension/` desktop CLS from `0.1153` to `≤ 0.01`, make the live Chrome Web Store listing visible to crawlers/LLMs in initial HTML, and improve accuracy on `Q6` and `B1`.
- **Affected money prompts & URLs:** `Q6`, `B1`, `B2`; `/extension/`, `/pro/`, `/llms.txt`.
- **Baseline (2026-12-30 PT):** Desktop CLS on `/extension/` = `0.1153`; no-JS HTML has `comingSoon=true, liveCwsLink=false`; `/llms.txt` omits `/extension/` and `/pro/`; GA4 28d `extension_cta_click` = `7`.

### EXP-004: Consolidate 5 Three-Way Tool/Best/Tool-Category Triplicates
- **Status:** Proposed — awaiting Roshawn's approval (URL/redirect policy)
- **Change made:** Consolidate exact 100%-overlap triplicates for `midjourney`, `stable-diffusion`, `dall-e`, `cursor`, and `github-copilot` onto one canonical page per tool (with 301 redirects from retired duplicate routes and preserved editorial sections/workshops on the surviving URL).
- **Hypothesis:** Concentrating internal links and query signals onto a single URL per tool will stop cannibalization seen in GSC (`dall-e prompts`, `midjourney prompts`, `github copilot prompts`) and lift Position 14–24 tool queries into the top 10.
- **Affected money prompts & URLs:** `Q8`, `Q9`; `/tools/{midjourney,stable-diffusion,dall-e,cursor,github-copilot}/`, `/best/{midjourney-prompts,stable-diffusion-prompts,dall-e-art-prompts,cursor-ai-prompts,copilot-prompts}/`, `/prompts/{tool}/{category}/`.
- **Baseline (2026-12-29 PT, GSC 28d):** `/tools/stable-diffusion/` 3c/363i/pos 16.7; `/tools/dall-e/` 0c/180i/pos 18.9; `/best/copilot-prompts/` 0c/224i/pos 18.7; `/tools/cursor/` 1c/74i/pos 44.3; `/tools/midjourney/` 2c/26i/pos 45.3.

### EXP-005: Answer-First AEO Refresh on AI Slop Cluster (`/prompts/ai-slop-remover/` & `/guides/remove-ai-slop-from-writing/`)
- **Status:** Proposed — awaiting Roshawn's approval (customer-facing copy)
- **Change made:** Apply drafted direct-answer opening block, concise quotable anti-slop ruleset, and updated title/meta description from `04-proposed-copy-drafts.md`.
- **Hypothesis:** Because Perplexity already retrieves `/prompts/ai-slop-remover/` (`responses: 1`, `cited_responses: 0`) and Google ranks both pages in positions `8–11`, adding an answer-first quotable summary will convert candidate retrieval into Perplexity/ChatGPT citations and recover lost GSC clicks.
- **Affected money prompts & URLs:** `Q3`; `/prompts/ai-slop-remover/`, `/guides/remove-ai-slop-from-writing/`.
- **Baseline (2026-12-29 PT):** GSC 28d: `/prompts/ai-slop-remover/` `15` clicks / `393` imp / pos `8.0` (prev `27` clicks / pos `4.9`); `/guides/remove-ai-slop-from-writing/` `10` clicks / `581` imp / pos `10.9` (prev `29` clicks / pos `7.2`). Brand Radar Perplexity: `1` retrieval, `0` citations.

### EXP-006: Brand Name Unification (`AI Prompt Index`) + `/about/` E-E-A-T Refresh + `Organization.sameAs` Cleanup
- **Status:** Proposed — awaiting Roshawn's approval (brand name & copy)
- **Change made:** Standardize visible brand name and schema to `AI Prompt Index` (`alternateName: ["AIPromptIndex", "AIPromptIndex.io"]`), add Roshawn Franklin as `founder`, fix `sameAs` (remove `aitoolindex.io`, add Chrome Web Store & YouTube), and publish refreshed `/about/` copy.
- **Hypothesis:** Consistent entity signals across the site, schema, GitHub, and Chrome Web Store will eliminate brand conflation with `thepromptindex.com` in search and AI answers (`B1`, `B2`).
- **Affected money prompts & URLs:** `B1`, `B2`; `/about/`, site-wide `Organization`/`WebSite` JSON-LD.
- **Baseline (2026-12-30 PT):** Web search conflates `AI Prompt Index` with `The Prompt Index`; GSC 28d shows 45i for `"the prompt index"` and 0 recorded clicks for `"ai prompt index"`.

### EXP-007: Third-Party Directory & Alternative Listings (AlternativeTo, SaaSHub, TAAFT, Futurepedia, Product Hunt)
- **Status:** Proposed — awaiting Roshawn's execution/approval (human login/CAPTCHA required; never automated or submitted without approval)
- **Change made:** Submit accurate free/Pro listings using `03-ai-visibility-baseline-and-outreach.md` Template A.
- **Hypothesis:** Earning legitimate, non-spam third-party listings and alternative pages where AI search engines check comparisons will raise DR above 0.8 and produce the first non-branded mentions on `Q1`, `Q6`, and `Q7`.
- **Affected money prompts & URLs:** `Q1`, `Q6`, `Q7`, `B1`, `B2`; `/`, `/extension/`, `/pro/`.
- **Baseline (2026-12-29 PT):** Ahrefs DR `0.8`; `0` Brand Radar mentions; `1` GA4 AI referral session/28d.
