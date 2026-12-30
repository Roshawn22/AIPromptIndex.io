# AI Prompt Index — SEO / AEO / GEO Playbook & Weekly Tracking Plan

*Updated: December 30, 2026 (PT)*

> **Automation status:** **ALL new automation is disabled.** Existing repo workflows (`SEO Data Pull`, `SEO Weekly Pull`, `SEO Monthly Pull`) were not modified, and no new scheduled jobs, paid AI API runs, or outreach automations have been enabled. Enable any new automation only after Roshawn approves the schedule and cost.

---

## 1. Short Operating Playbook

This playbook translates Nate Herk's AI-search workflow (*crawlability → measure buyer questions → compare cited sources → close on-site and third-party gaps*) into repeatable operating rules for AI Prompt Index.

### Core Principles (Initial Rules — Update Only After 2-Run Confirmed Wins)
1. **One canonical URL per search intent.** Never maintain two or three URLs showing the exact same prompt list (e.g., `/tools/{tool}/`, `/best/{tool}-prompts/`, `/prompts/{tool}/{category}/`). Consolidate duplicates so internal links, backlinks, and click signals compound on one page.
2. **Initial HTML must tell the complete truth.** Every prompt template, explanation, price (`$0` free vs. `$4.99/mo` Pro), and live Chrome Web Store CTA must appear in server-rendered/static HTML without JavaScript. Avoid client-swapped pre-launch banners that mislead crawlers and cause CLS.
3. **Answer first, then customize.** AI engines retrieve passages from the top of a page before extracting deeper blocks. Priority pages should open with 2–3 self-contained sentences directly answering the buyer question (including honest "not a good fit for" caveats) before dropping users into interactive widgets.
4. **One consistent brand entity everywhere.** Use one primary name (`AI Prompt Index`, pending approval) across visible copy, schema, GitHub, Chrome Web Store, and third-party directories, and keep `sameAs` strictly limited to official profiles of AI Prompt Index (not sister brands like AIToolIndex.io) to avoid conflation with similarly named competitors (`The Prompt Index`).
5. **Win third-party citations, not just on-page tweaks.** AI assistants answer most buyer questions by reading third-party lists, comparisons, directories, GitHub repositories, Reddit threads, and YouTube reviews. Pair every on-site improvement with legitimate distribution: open research datasets (`/research/prompt-fields/`, `/research/prompt-overlap/`), accurate directory/alternative listings, verifiable interactive demos, and honest community participation.
6. **Keep dates, metrics, and reviews 100% honest.** Never fabricate reviews, quotes, or claims; never bump `lastmod` dates on rebuilds without a real content edit; request Chrome Web Store reviews only from all recent users neutrally with zero incentives.

### Verified Lessons Promoted to Playbook (2-Consecutive-Run Wins)
*(Empty until experiments in `05-experiment-log.md` hold improvement across two consecutive weekly runs.)*

---

## 2. Weekly Tracking Plan

### Cadence & Timing
- **Recommended weekly review slot:** **Mondays at 08:00 AM PT** (one hour after the existing `SEO Data Pull` and `SEO Weekly Pull` GitHub Actions workflows complete at ~07:05–07:10 AM PT).
- **Comparison rule:** Compare **Week N** directly against **Week N-1** (and against the pre-change experiment baseline).
- **Two-run confirmation gate:**
  - Week +1 positive delta → mark experiment `Watching (1/2 runs)`.
  - Week +2 sustained positive delta (same direction, no reversion) → mark experiment `Confirmed Win (2/2 runs)` and add a 1–2 sentence rule to Section 1 ("Verified Lessons Promoted to Playbook").
  - Week +1 positive, Week +2 reversion → mark `Inconclusive / Noise` (do not add to playbook).

### Step-by-Step Weekly Run Checklist (~30–45 Minutes Manual)

1. **Recover latest encrypted automated reports (read-only, $0 extra cost):**
   Follow `docs/seo/private-reports.md` to decrypt Monday's `seo-data-pull-<run>` and `seo-weekly-pull-<run>` artifacts into a private local temp directory (never commit decrypted reports to git).
2. **Record Search & Traffic Scorecard (compare vs. prior Monday):**
   - **GSC (`gsc-pages.json`, `gsc-queries.json`, `gsc-page-queries.json`):** 28d clicks, impressions, CTR, weighted avg position; position 4–20 movers; cannibalization pairs check; branded query clicks/impressions.
   - **GA4 (`ga4-landing-pages.json`, `ga4-referrals.json`, `ga4-conversions.json`):** 28d organic sessions, engaged session rate, `(not set)` organic share, AI referral sessions by source (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`), `prompt_copied`, `extension_cta_click`, `newsletter_signup_success`.
   - **Bing (`bing-webmaster.json` + manual UI spot-check):** Clean non-spam query clicks/impressions; monthly spot-check of the **Bing AI Performance Report** in Bing Webmaster UI (since API does not expose it).
   - **Ahrefs (`ahrefs-overview.json`, `ahrefs-site-audit.json`, `ahrefs-rank-tracker.json`, `brand-radar.json`):** DR, legitimate (non-`.shop`) referring domains, Site Audit warnings/notices, Rank Tracker top-100 count, and Brand Radar mentions/citations/retrieved-uncited URLs.
3. **Run Money-Prompt AI Visibility Check (12 questions from `02-business-profile-and-money-prompts.md`):**
   - **Manual zero-cost mode (default until API budget approved):** Send the 12 money prompts (`Q1–Q10` non-branded, `B1–B2` branded) to **ChatGPT, Claude, and Perplexity** 3 times each in fresh temporary/incognito chats (`108` runs; or rotate 4 priority prompts/week = `36` runs/week if time-constrained, running all 12 monthly).
   - Log per-run fields in a private tracking sheet (outside git): `date_pt`, `engine`, `run_number`, `question_id`, `question_type`, `brand_mentioned`, `brand_url_cited`, `cited_brand_urls`, `competitors_named`, `all_cited_urls`, `search_or_memory`, `brand_description_accurate`.
   - **Report branded (`B1–B2`) and non-branded (`Q1–Q10`) mention & citation rates separately.**
4. **Update Experiment Log & Outreach Queue:**
   - Update active experiments in `05-experiment-log.md`.
   - Extract any newly cited third-party URLs that mention competitors but omit AI Prompt Index and append them to the outreach queue in `03-ai-visibility-baseline-and-outreach.md`.
   - Pick at most **1–2 focused changes** for the coming week so results remain attributable.

---

## 3. Optional Automation Cost Estimate (DISABLED Pending Approval)

No automated AI-visibility polling workflow has been created or enabled. If Roshawn later approves automating the weekly 12-question × 3-run × 3-engine check via API (e.g., a Monday 07:15 AM PT GitHub Action that seals results into the existing age-encrypted archive):

| Option | Engines Covered | Runs / Week | Est. Incremental Cost | Notes |
|---|---|---:|---:|---|
| **Manual free-tier / existing web plans** | ChatGPT, Claude, Perplexity | 36–108 | **$0.00 / mo** | Highest fidelity to consumer web search UI; ~20–60 min/week. |
| **Ahrefs Brand Radar expansion** | ChatGPT, Perplexity, Gemini (+ check Claude/Copilot/AIO toggle) | Monthly/Weekly per plan | **Check Ahrefs Standard UI** | Already paid (`708,185 / 800,000` API units left on Dec 29); verify whether turning on Claude/Copilot/AIO in Brand Radar UI incurs add-on fees before toggling. |
| **Custom Search-Enabled API Script (OpenAI + Anthropic + Perplexity)** | ChatGPT (Responses + web_search), Claude (Messages + web_search), Perplexity (Sonar) | 108 (12 Qs × 3 runs × 3 engines) | **~$1.10 – $2.55 / week** (~$4.50 – $10.20 / mo) | Requires Roshawn's explicit approval of schedule, API keys, and monthly spend cap before implementing or enabling. |

---

## 4. Weekly Scorecard Snapshot Table

| Week Ending (PT) | GSC 28d Clicks | GSC 28d Imp | GSC Avg Pos | GA4 Org Sess | GA4 AI Ref Sess | Ahrefs DR | Brand Radar Cited | Non-Branded AI Mention % | Branded AI Accuracy % | Active Experiments |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **2026-12-28 (Baseline)** | 101 | 9,725 | 28.64 | 106 | 1 | 0.8 | 0 (1 uncited) | 0% *(Brand Radar 5 Qs; 3×3 unrun)* | Unknown *(web proxy conflated w/ The Prompt Index)* | EXP-001 (Draft PR #60) |
| *(Next week: 2027-01-04)* | — | — | — | — | — | — | — | — | — | — |
