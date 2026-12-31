# Phase 5 · Pre-release review

December 30, 2026 PT · [Draft PR #60](https://github.com/Roshawn22/AIPromptIndex.io/pull/60) against `main` at `aa6f2ab` · [Phase 4 editorial decisions](09-phase-4.md)

> [Phase 6](12-phase-6.md) applies the wording below in the draft, changes the store check and records the release sequence.

**Keep the PR in draft.** The first example to review remains the [meeting demo](10-editorial-evidence.md#meeting-demo). It works with the free web library. Hold the Chrome comparison until the public pages agree with the listing. No coverage request or experiment started. Merging to main starts the release. After CI passes, the [workflow](../../.github/workflows/production-release.yml) deploys Convex, deploys the site to Vercel, checks that the homepage responds, then submits every sitemap URL to IndexNow. There is no approval step, and the submission cannot be undone. See the [release sequence](12-phase-6.md#what-a-merge-does).

## What changed during review

| Finding | Evidence and fix | Regression check |
|---|---|---|
| The full sample became inaccessible when script downloads failed. | On [Home](../../src/pages/index.astro) and [Chrome](../../src/pages/extension.astro), the sample stayed at four lines with inactive controls. The [sample](../../src/components/extension/PromptSample.astro) now reserves that space during startup, then shows the complete template if the controls remain inert. | [Chromium tests](../../scripts/extension.test.mjs) compare the visible, unclipped text with the packaged template at 375 px, with JavaScript off and with external JS blocked. |
| Mobile navigation required a working handler. | With JavaScript disabled, the menu button had no effect. [Header](../../src/components/global/Header.astro) now marks the menu ready after binding its handler. The [fallback](../../src/styles/index/responsive.css) shows the links directly when the handler is absent. Astro can still run an inline menu when external JS fails. | Both failure cases expose Prompts and Submit without horizontal overflow. The functioning menu still opens and closes at phone and tablet widths. |
| The Portuguese homepage appeared in `llms.txt` even when absent or excluded from indexing. | [Discovery links](../../src/pages/llms.txt.ts) now follow the approved, indexable language alternates. This preserves the link in the Portuguese build. | The [localization guard](../../scripts/seo/guard-localization-pilot.mjs) checks both presence and absence against the build flags and approval status. |

No new redirects, URL or crawler-policy changes, pricing edits, analytics changes or public wording in Phase 5.

## Build evidence

| Local build | HTML files | Indexable pages | Sitemap URLs | Portuguese homepage in llms.txt |
|---|---:|---:|---:|---|
| Default | 285 | 282 | 282 | No |
| Localization review | 310 | 282 | 282 | No |
| Approved Portuguese enabled for indexing | 293 | 290 | 290 | Yes |

A local crawl compared the actual URL sets, canonical and Open Graph URLs, robots tags, language alternates and internal destinations. Each sitemap matched its indexable set. Following HTML links from Home reached every indexable page within three clicks. Indexable descriptions and Open Graph titles were unique within each build. Seven links to `/compare/#drafts` lacked a static fragment target. The [comparison component](../../src/components/prompt/PromptCompare.tsx) reads the hash. In Chromium the link opened My drafts with both editors visible.

- Node 22 passed 144 unit, 24 browser integration, six Chrome package/site and six Pro tests. `npm run ci` passed with zero Astro errors, zero warnings and six existing hints. Both additional builds passed localization checks.
- The [editorial demo check](verify-editorial-demo.mjs) matched the preview and simulated clipboard to all 177 templates after filling 857 fields in 860 positions. Meeting reset and both Checker examples passed.
- In local Chromium with JS file responses delayed 250 ms, Home and Chrome showed no horizontal overflow at 375, 390, 960 and 1440 px. Summed layout shifts without recent input stayed below 0.004 per load through 350 ms after load. These short observations cannot establish field Core Web Vitals.
- Local fixtures covered a matching store ID, absent build configuration, mismatched ID, 503 and failed network request. Home, Chrome and Pro retained ordinary install links with the configured ID and JavaScript off. Missing configuration produced no install links. With scripts running, a failed check or mismatched ID removed the links. Phase 6 changed this: a failed check now keeps them. No checkout or real analytics event was sent.

## Decisions before release

1. **Review guide claims.** The [business guide](../../src/data/guides/chatgpt-for-business.md) retains 20 “Time saved” estimates from main. One also claims improved close rates. Its title and summary propagate into `llms.txt`. I found no supporting measurements for those outcomes. Remove the estimates and the testing claims unless supported by documented methods. The [introductory guide](../../src/data/guides/prompt-engineering-101.md) also promises weekly prompt drops. Confirm the cadence or remove that promise. Phase 6 applied these edits in the draft.
2. **Check public consistency before any Chrome comparison.** The [store listing](https://chromewebstore.google.com/detail/ai-prompt-index/fllepjkecegcojnodiinfckancijblmp) describes 177 templates. The public [homepage](https://aipromptindex.io/), [extension](https://aipromptindex.io/extension/) and [Pro](https://aipromptindex.io/pro/) still contained prelaunch wording in the initial response. Pro showed $4.99 USD per month. At a separately approved release, verify the configured ID in the built HTML, the rendered destination and the price again. Phase 6 confirmed from the live HTML that the store ID, Pro and Portuguese indexing are switched on in production. Verified crawler behavior remains unconfirmed.
3. **Keep results separate.** Use the [guest baseline](08-phase-3.md) and [weekly plan](06-playbook-and-weekly-tracking-plan.md) for any future comparison. Local tests provide no evidence of more visits, mentions or citations. Recheck the changed pages and redirect destinations after an authorized release before interpreting those metrics.

### DRAFT — needs Roshawn's review

- **Business guide H1 and listing title** — ChatGPT for Business: 20 Prompts by Department
- **Business guide description and meta description** — Choose from 20 ChatGPT prompts for marketing, sales, operations, HR and finance. Replace the placeholders with details from your own task.
- **Introductory guide closing** — [Browse the prompt library](https://aipromptindex.io/prompts/) and choose a template for a task you do often. Try it with your own details and check the result before using it.
