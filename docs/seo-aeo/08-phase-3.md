# Phase 3 review and pre-release baseline

December 30, 2026 PT · [Draft PR #60](https://github.com/Roshawn22/AIPromptIndex.io/pull/60) · [Phase 2 scope and rollback](07-phase-2.md)

> **DRAFT — needs Roshawn's review.** All customer-facing wording in this branch remains a proposal. The earlier [copy library](04-proposed-copy-drafts.md) is historical. Use the actual PR diff for review. No release, submission, paid call, message or schedule change.

## Review outcome

Rebased the branch onto main at `aa6f2ab`, preserving the Skool and YouTube destinations from #59 and #61. The push was protected by a lease on the prior branch tip. No merge into main. The code reviewed below ends at `995f36a`.

- **About and Home.** Use AI Prompt Index in the ecosystem paragraph alongside Roshawn Builds Tech. Compact aliases remain in schema and some title suffixes. In the first preview, three spaces were missing beside inline links. Explicit spaces now separate “names appeared”, “fields and” and “offline. Optional” in the rendered text.
- **Guides.** The business guide now points to the business category and library filters. Its previous closing promised weekly additions, stress-testing and a specific newsletter cadence without evidence. The beginner guide now uses the actual meeting notes and LinkedIn fields. No email or prompt template edits. The business guide's existing headline about time saved still needs evidence before reuse in marketing.
- **Discovery and pricing.** The ChatGPT catalog includes coding as well as writing and business. The DALL-E tool lists nine prompts and its art selection lists four. The two studies are dated catalog measurements. The draft Pro metadata quotes the monthly price and features visible on the page. Billing, cancellation and availability were outside this copy review.
- **Decision.** Keep the one consolidation as a pilot. No broad redirects or crawler changes. Compare cluster totals for four weeks only after an authorized release ([sequence and side effects](12-phase-6.md#what-a-merge-does)). Count a win after two consecutive weekly improvements under the [playbook](06-playbook-and-weekly-tracking-plan.md).

## Verification on the draft

| Check | Evidence and limits |
|---|---|
| Browser | Automatic branch preview at 390 × 844 and 1440 × 900 CSS pixels. Home, About, Contact, ChatGPT, DALL-E, DALL-E art, best AI prompts, writing, beginner, business and Midjourney guides, the retired DALL-E path, Pro and extension. One H1 each, no document-width overflow, expected production canonical, no active GA tag. Emulated sizes on a desktop browser. |
| Interaction | Mobile menu opened and closed with Escape. On both widths an edited topic persisted across Outline → Draft. Expansion worked on a clamped step. Reset restored the original topic and Outline. |
| Preview indexing | All 14 requests ended at 200 with `X-Robots-Tag: noindex`. A nonexistent path returned 404. Compare and prompt of the day had `noindex, follow`, 404 had `noindex, nofollow`, all three without language alternates. The preview sitemap had 290 distinct canonical-domain URLs, excluding the retired path and both utilities. |
| Redirects | Both sizes recorded one hop from `/prompts/dall-e/image-generation/?ref=phase3` to `/tools/dall-e/?ref=phase3`. Eight local cases passed with compiled Vercel routes, covering www root, slash, file, slashless handling, bare hosts, preview host and pilot. Actual production www and CDN behavior remain unverified. |
| HTML and schema | Parsed 285 default and 293 Portuguese-enabled HTML files without script execution. All 177 English bodies and descriptions matched the catalog in both builds after normalizing whitespace. One H1 per page. All root-relative and same-origin anchor destinations resolved to files, excluding fragments. Parsed 1,890 and 1,931 JSON-LD blocks respectively. Checked primary names, extension and Pro breadcrumbs, study organization references and both DALL-E list counts. This does not establish rich-result eligibility. |
| Store and analytics | Preview exposed no install anchors on Home, extension or Pro. Local builds with the verified public ID included all three. No hosting settings changed. A stub document, test ID and simulated clock verified one loader and initial configuration for timeout, early input and an idle callback race, and none on a preview hostname. Live event delivery, field performance and search lift remain unknown. |
| Local suites | Node 22. 144 unit, 24 browser integration, four packaged Chrome and six Pro tests passed. `npm run ci` passed with zero Astro errors or warnings and six existing hints. Review build 310 pages. Portuguese build 293 pages. Default 285 pages. Localization checks returned zero warnings. Git whitespace check passed. |

## Guest AI baseline

**The brand was easy to find by name but absent from recommendations.** All six branded answers cited the site. None of the 30 unbranded answers named or linked to it. Eighteen linked to other resources. The other 12 answered directly without external links.

**36 of 108 planned answers completed.** [Run log and cited URLs](ai-visibility-2026-12-30.csv) · [Question map](02-business-profile-and-money-prompts.md) · [Reusable blank sheet](ai-visibility-template.csv)

| ChatGPT guest, December 30 PT | Completed | Brand named | Site linked | Answers with external links |
|---|---:|---:|---:|---:|
| Non-branded | 30 | 0 | 0 | 18 |
| Branded | 6 | 6 | 6 | 6 |

The same signed-out browser used fresh conversations and the exact worksheet wording. There were no follow-ups. The website chose the model and search mode. Count only the assistant's answer, excluding the question. Count links to aipromptindex.io separately from the store and thepromptindex.com. A mention of the other brand alone does not qualify. The CSV includes public URLs shown inline or in the source list, deduplicated within each answer and stripped of campaign tracking. Search is marked unknown without a search indicator or source panel. Do not infer model memory from a missing citation. No answer transcripts, session URLs or customer data are stored.

Claude required sign-in. Perplexity returned a sign-up request on Q1. No account was created. Those two engines have zero completed answers and unknown visibility. ChatGPT Q10 run 1 stalled mid-answer and was excluded. A replacement fresh conversation filled that slot. There were 37 ChatGPT attempts for 36 usable answers. Missing rows never count as misses. This is a small pre-release sample from one browser. Do not combine it with [Brand Radar or ordinary searches](03-ai-visibility-baseline-and-outreach.md), or attribute results to this draft.

| Question | Answered | Named | Cited | Any linked source |
|---|---:|---:|---:|---:|
| Q1 | 3 | 0 | 0 | 3 |
| Q2 | 3 | 0 | 0 | 0 |
| Q3 | 3 | 0 | 0 | 0 |
| Q4 | 3 | 0 | 0 | 0 |
| Q5 | 3 | 0 | 0 | 3 |
| Q6 | 3 | 0 | 0 | 3 |
| Q7 | 3 | 0 | 0 | 3 |
| Q8 | 3 | 0 | 0 | 3 |
| Q9 | 3 | 0 | 0 | 3 |
| Q10 | 3 | 0 | 0 | 0 |
| B1 | 3 | 3 | 3 | 3 |
| B2 | 3 | 3 | 3 | 3 |

### What to do with this baseline

- **Start with free libraries (Q1), prompt checking (Q5), Chrome privacy (Q6) and alternatives (Q7).** All three responses for each linked to other resources. DAPT, Founderz and prompts.chat appeared in all three Q1 answers. Tolioo appeared in all three Q5 answers and Open Prompt Manager in all three Q6 answers. Separate sites the assistant recommends from sources that compare several tools. Prepare one public, repeatable task for each relevant page. Check a rough prompt, fill in a reusable template and show what the side panel can do without an account.
- **Review Q8 and Q9 as task-specific gaps.** The image answers reference visual galleries and guides. Coding answers point to actual files in public repositories and editor documentation. Before drafting a new page, test whether existing examples make framing decisions and file formats clear enough to reproduce.
- **Treat answers without links separately.** An assistant can write its own sample prompts for Q2, Q3, Q4 and Q10. A missing citation when there are no outside sources gives less information about competing libraries.
- **Preserve the distinction between brands.** All three B1 answers also discussed The Prompt Index. Keep the primary name, website, free scope and paid price together. B2 run 2 cited the [privacy policy](https://aipromptindex.io/privacy/) but dated it December 19 instead of the visible December 22, 2026. The extension’s local hostname check and no-chat-reading description agree with the policy. Recheck that date on the next run. Keep the site's real revision date. The Chrome listing shows the developer as “slight edge ai”, which appears on no site page. That label does not establish corporate affiliation.
- **Repeat consistently.** Use a fresh conversation for each slot. Compare the same engine, question and mode week over week. Leave Claude and Perplexity blank until authorized free sessions are available. Record changes in the [experiment log](05-experiment-log.md). This initial observation cannot establish a win.

## Cited pages to evaluate for editorial coverage

See the [Phase 4 review order](09-phase-4.md) and [tested editorial examples](10-editorial-evidence.md) for the next decisions.

ChatGPT surfaced these pages in Q1 and Q7. On December 30 PT each returned 200 in the browser. A check of rendered body text and destination hosts found competitor references and no AI Prompt Index mention or link. This establishes fit for a closer look. It tells us nothing about an author's intent or a future citation. No contact or submission was made.

| Priority | Cited page and type | Evidence and legitimate next step |
|---|---|---|
| 1 | [Prompt Architects, free AIPRM alternatives](https://prompt-architects.com/blog/290-free-aiprm-alternatives-that-dont-gate-the-good-prompts) · alternatives list | Appeared in all three Q7 source lists. Names prompts.chat, Prompt Genius and PromptHub. Prepare a reproducible demo of a public template, variable editing and copying while signed out. Document how a side panel differs from an in-chat interface. |
| 2 | [The Fast Track AI, free prompt libraries](https://thefasttrackai.com/blog/free-prompts) · list article | Names prompts.chat. Reproduce the no-account workflow on a meeting template and verify that the library matches the article’s definition of free. |
| 3 | [Serplark, prompt management tools](https://www.serplark.com/blog/best-ai-prompt-management-tools/) · comparison | Names AIPRM, PromptDrive and PromptHub. Verify the comparison criteria against local favorites, offline public prompts and optional paid sync. Distinguish a personal tool from a shared team workspace. |
| 4 | [Serplark, prompt generator tools](https://www.serplark.com/blog/best-ai-prompt-generator-tools/) · comparison | Appeared twice for Q7. Names FlowGPT, PromptPerfect and PromptHero. Check whether editable templates qualify. If the article only tests model-generated prompts, skip it. Group any future review with the other Serplark article. |
| 5 | [Prompt Architects, SurePrompts alternatives](https://prompt-architects.com/blog/638-sureprompts-alternatives-6-prompt-generators-compared) · comparison | Includes AIPRM and Snack Prompt. Check whether the builder matches the tasks tested. Treat both articles at this publication as one potential editorial relationship. |
| 6 | [The AI Directory, prompts](https://theaidirectory.io/categories?category=Prompts&changes=1) · directory | PromptLayer appeared in the viewed category. Check the full catalog for an existing entry and confirm free eligibility before considering a listing. Absence from this view alone does not establish a sitewide gap. |

A competitor's own listing is useful product evidence but generally a poor editorial target. For Q6, compare what the [Chrome listing](https://chromewebstore.google.com/detail/fllepjkecegcojnodiinfckancijblmp) and the [extension page](https://aipromptindex.io/extension/) disclose about access, what stays local and when sync applies. Avoid broad claims that the product collects no data.
