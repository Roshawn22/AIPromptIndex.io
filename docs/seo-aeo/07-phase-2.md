# Phase 2 decisions and verification

> [Phase 3](08-phase-3.md) records the subsequent rebase, copy review, preview checks and guest AI results.

December 30, 2026 PT · [Draft PR #60](https://github.com/Roshawn22/AIPromptIndex.io/pull/60) · No production release

> **DRAFT — needs Roshawn's review.** All customer-facing changes in this branch are for review, including the metadata, examples, navigation labels and research summaries. This record supersedes the broad proposals in the original audit. No measurement below represents an outcome of the draft.

## What to review

| Area | In the draft | Intentionally held |
|---|---|---|
| Brand | AI Prompt Index in Organization, WebSite, social metadata, About, public catalogs and selected titles. Keep both compact aliases. Remove the separate tools directory from sameAs. | Compact title suffix on untouched pages. No founder or profile claims added. Leave the ecosystem and channel paragraph, including its compact alias, to coordinate with #61. The contact metadata is separate from the social links in #59 and #61. |
| Search | Test the title and description on the ChatGPT tool page. Give writing visitors separate paths to outlining, identifying generic language and revising it. Connect the best-prompts introduction to three worked examples. Remove a stale fixed count from the data analysis description and the unapproved German draft. | Keep all individual prompt URLs. Allow recent edits to the AI slop guide and template to settle. No other collection consolidations. |
| Chrome | The homepage, extension and pricing pages include ordinary store links when the verified listing ID is configured. The demo works separately. The availability check replaces links only when the store confirms the listing is gone (changed in [Phase 6](12-phase-6.md)). Pro checkout still requires positive verification. The initial demo reserves room for controls and the mobile header avoids a second row during startup. | With JavaScript disabled, the link reflects build configuration only. An unavailable listing requires a configuration update and rebuild to remove it from static HTML. No billing or subscription changes. |
| Discovery | Link both public studies from the homepage, About and Prompt Engineering 101. Add extension and pricing links to llms.txt. Keep compare and prompt-of-the-day out of the sitemap with noindex, follow. | No changes to robots.txt, training permissions, 404 policy, translation approvals or public research data. |
| Measurement | Schedule analytics on early interaction or load at 2.5 seconds. Check the single-load guard when the idle callback races the timer. | No new trackers, scheduled runs, paid calls, outreach or submissions. Changes in recorded short visits cannot be interpreted as audience growth on their own. |

## Search evidence and one consolidation

Source data comes from the project's [December 30 daily report](https://github.com/Roshawn22/AIPromptIndex.io/actions/runs/52776739194) and [December 28 weekly report](https://github.com/Roshawn22/AIPromptIndex.io/actions/runs/52322808942). Only aggregates are recorded here. The later Search Console page totals were **100 clicks on 9,427 impressions** for December 2–29, following 163 on 11,474 for November 4–December 1. The earlier audit used a window ending December 28. The periods overlap and are not independent tests.

| English page | Dec 2–29 clicks | Impressions | Average position |
|---|---:|---:|---:|
| /tools/dall-e/ | 0 | 182 | 18.8 |
| /best/dall-e-art-prompts/ | 0 | 43 | 23.5 |
| /prompts/dall-e/image-generation/ | 0 | 1 | 8.0 |
| /tools/chatgpt/ | 13 | 687 | 14.1 |
| /categories/writing/ | 3 | 540 | 25.6 |
| /best/best-ai-prompts/ | 0 | 591 | 30.0 |
| /guides/remove-ai-slop-from-writing/ | 9 | 556 | 11.1 |
| /prompts/ai-slop-remover/ | 14 | 365 | 8.1 |

The three DALL-E listings shared nine templates. The tool and art listings appeared for four shared queries, including “dall-e prompts” (37 and 7 impressions respectively). The category URL had no reported query row in this window. Its earlier window had three impressions and one organic landing session with zero recorded key events. The limited weekly external-link report listed none of these URLs. Query filtering and report limits make distinct demand and complete backlink counts unknown.

The category listing duplicated the tool inventory and its general image-generation purpose. A permanent redirect sends **only /prompts/dall-e/image-generation/ to /tools/dall-e/**. The destination keeps all nine prompts and adds a bookshop-to-bakery exercise for controlling viewpoint and lighting. The art roundup retains its URL and focuses on four design templates with a style comparison. Shared inventory alone does not establish harmful competition.

After an authorized release ([sequence and side effects](12-phase-6.md#what-a-merge-does)), evaluate the three URLs together for at least four weeks. Compare clicks, copies, art-specific queries and indexed destinations against the preceding four weeks and the unchanged Stable Diffusion cluster. Page impressions can overlap. Require two consecutive weekly improvements before expanding. Investigate missing targets, new 404s or lost distinct queries immediately. Roll back the pilot by restoring its collection record and original date, removing its single redirect and restoring the prior art selection together. Permanent redirects can be cached.

## Redirect verification

Vercel's existing star pattern matched paths without a final slash. The explicit repeated-segment pattern adds the trailing slash to both the source and destination for the exact www host. The root and file rules stay in place. Local compilation with @vercel/routing-utils 6.6.4 produced an anchored slash-terminated rule and status 308. [Vercel documents automatic slash normalization](https://vercel.com/docs/project-configuration/vercel-json#trailingslash).

| Request | Expected response after release |
|---|---|
| www root or /sitemap-index.xml | 308 to the same path on the bare domain |
| www /prompts/ or /tools/chatgpt/?ref=test | 308 to the same path and query on the bare domain |
| Bare /tools/chatgpt/ | 200, self-canonical |
| Bare /prompts/dall-e/image-generation/ | 308 to /tools/dall-e/ then 200 |
| Unrelated preview host /prompts/ | No www redirect |

A slashless request can first receive Vercel's automatic slash redirect. A retired path on www can also need a second hop. After release, verify the actual chain and query preservation through Cloudflare. Neither an Astro build nor the preview hostname exercises the production host rule.

## Research and independent coverage

The [dated catalog](https://aipromptindex.io/research/prompt-fields/2026-12-19.json) contains 857 fields across 177 templates, with 491 of 602 distinct labels appearing once. The [pair analysis](https://aipromptindex.io/research/prompt-overlap/) finds 640 of 15,576 pairs with at least one exact label match. An additional check found **27 templates with no field name shared with any other template**. Reproduce by collecting the two template URLs from each pair with a nonempty shared array in compareFields, then counting snapshot URLs outside that set. Exact spelling misses semantic matches. This says nothing about user behavior or model performance.

These are prospective editorial fits, separate from the [observed citation sample](03-ai-visibility-baseline-and-outreach.md). Coverage and interest are unknown.

| Priority | Publication | Evidence to prepare for editorial review |
|---|---|---|
| 1 | [Data Is Plural](https://www.data-is-plural.com/) · dataset newsletter | Dated CSV, field definitions, reproducible notebook and the 10 versus 18 audience-label example. Verify current submission policy first. |
| 2 | [FlowingData](https://flowingdata.com/) · visualization publication | Show how the result changes when the minimum match moves from one field to two. Include denominators and the reproducible Python analysis. |
| 3 | [Storytelling with Data](https://www.storytellingwithdata.com/) · education | Evaluate the classroom kit as an exercise in label choices and chart interpretation. Include its limitations and source files. |

## AI baseline

At the close of Phase 2, the [manual worksheet](ai-visibility-template.csv) had no completed runs. See [Phase 3](08-phase-3.md) for the later guest sample. Do not turn missing answers into negative results. Brand Radar monitors a separate five-question set monthly on ChatGPT, Perplexity and Gemini. It cannot establish Claude performance or branded accuracy. No paid API estimate has been accepted and no monitoring settings were changed.

## Local checks on December 30 PT

- Node 22 unit suite passed all 144 tests. Astro reported zero errors and zero warnings, plus six existing hints in browser tests. The standard build produced 285 pages. Indexing and localization guards passed.
- The review build produced 310 pages. The indexable Portuguese build produced 293 pages and kept all eight approved Portuguese pages indexable. Both localization checks reported zero warnings.
- Parsed both the 285-page and 293-page outputs without running scripts. All 177 English prompt bodies and descriptions matched the catalog after whitespace normalization. All root-relative and same-origin anchor destinations resolved to files. This check excludes fragment validity and external links. Checked one H1 per page, brand schema, research links, public install links and the nine-versus-four DALL-E inventories.
- In a local Chromium run with script requests delayed 180 ms, the extension page had no horizontal overflow. Summed unexpected layout shifts were below 0.001 at 1440 × 900 and 390 × 900. One synthetic run cannot establish field Core Web Vitals or a production improvement.
- Exercised the built analytics snippet with a test ID, a simulated clock and a stub document. The timeout, first interaction and delayed idle callback each produced one loader and one initial config event. The preview host produced none. No analytics request was sent.
- Confirmed that the manual AI worksheet has 108 unique engine, repetition and question combinations with no results populated. See the draft PR for the browser, extension and Pro test results.
