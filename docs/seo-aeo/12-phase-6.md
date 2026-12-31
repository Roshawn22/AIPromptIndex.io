# Phase 6 · Release preparation

December 30, 2026 PT · [Draft PR #60](https://github.com/Roshawn22/AIPromptIndex.io/pull/60) against `main` at `aa6f2ab` · [Phase 5 review](11-phase-5.md) · [Claims register](13-claims-register.md)

**On December 30, 2026 PT, Roshawn approved the Phase 6 wording, the automatic IndexNow submission, the merge and release, and the recommendations in the [claims register](13-claims-register.md).** This page was written before the merge. Nothing had been merged, deployed, submitted or sent at that point.

## Decisions for you

1. **IndexNow: approved.** Merging also submits about 290 URLs. It runs automatically and cannot be undone. Earlier releases did the same (the last one sent 291 URLs).
2. **Phase 6 wording: approved.** See the [approved copy](#approved-copy). The approval covers that list. Wording from Phases 2 to 5 is described in [Phase 2](07-phase-2.md#what-to-review) and [Phase 3](08-phase-3.md#review-outcome), and a merge publishes it too.
3. **Claims register: approved.** 43 of 47 rows are applied. Four are [held for a Portuguese reader](13-claims-register.md#held-for-a-portuguese-reader). **50 more claims of the same kinds [need your decision](13-claims-register.md#still-to-review).** They are unchanged and already live.
4. **Where should privacy and support requests go?** The privacy policy and Pro page send people to Contact, which offers only a Skool community, YouTube and prompt submission. A subscriber asking for data removal has no private channel on the site. I recommend adding a support email address. I did not choose one for you.
5. **Can search and analytics totals stay in this public repository?** [Document 01](01-audit-report.md) and [document 07](07-phase-2.md) contain Search Console, GA4, Bing and Ahrefs figures. They include no personal data. [Private reports](../seo/private-reports.md) says to keep downloaded data out of version control. Removing them now would not remove them from the pushed branch history.
6. **Are the Chrome listing details right?** It shows the developer as “slight edge ai”, a name used on no site page. Its data disclosure lists “Website content”, while the site says chats are not read. The package has no content scripts. Only you can check those answers in the developer dashboard.
7. **Can the privacy policy name Sentry?** The live site loads Sentry for browser error reports. The policy does not list it.

## What a merge does

The [release workflow](../../.github/workflows/production-release.yml) starts by itself after CI passes on main.

1. Deploys the Convex production functions. This PR changes no Convex code.
2. Builds and deploys the site to Vercel production.
3. Requests the homepage and checks that it responds. It does not check the content.
4. Submits every URL in the live sitemap to IndexNow.

A run can therefore finish green with a missing install link or a broken redirect. The [release check](verify-release.mjs) covers that gap. It sends only GET and HEAD requests and takes about 15 seconds.

### Before merging

- Note the current production deployment in Vercel. On December 30 it was `dpl_65z8HN5BbGhsqLWEqgvvNJn75fNB`, built from `aa6f2ab`.
- Record the 28-day Search Console and GA4 figures as the [experiment baseline](05-experiment-log.md).

### After the workflow finishes

Run `node docs/seo-aeo/verify-release.mjs`. All 22 checks should pass.

| Checked | December 30, before release | Expected after |
|---|---|---|
| Install links on Home, Chrome and Pro without JavaScript | “Coming soon” | Store link |
| `www` redirects below the root, with the query kept | 200, no redirect | 308 |
| `/prompts/dall-e/image-generation/` | 200 | 308 to `/tools/dall-e/` |
| Compare and prompt of the day | `noindex, nofollow` | `noindex, follow` |
| Brand in `og:site_name` | AIPromptIndex | AI Prompt Index |
| Chrome and pricing in `llms.txt` | Missing | Listed |
| Time-saved estimates in the business guide | Present | Gone |
| DALL-E retirement notice | Missing | On both pages |
| Sitemap | 291 URLs, all 200 | 290 URLs, all 200 |
| Pro price, Pro sign-in, eight Portuguese pages, 404 page, store check | Correct | Unchanged |

Before the release, 8 of 22 checks passed. The other 14 are all changes in this PR.

### If something is wrong

- **Site:** use Vercel Instant Rollback to the deployment noted above. Convex needs no rollback for this PR.
- **After a rollback,** Vercel stops assigning the domain to new deployments. Promote the next good deployment by hand, then run the release check. Do not rely on a green workflow.
- **IndexNow:** a submission cannot be recalled. Engines will find the restored pages when they next crawl.
- **DALL-E redirect:** follow the [Phase 2 rollback](07-phase-2.md#search-evidence-and-one-consolidation). Browsers may keep a permanent redirect.

## What changed in Phase 6

| Finding | Fix | Check |
|---|---|---|
| This PR hid a working install link whenever the store check timed out or failed. The failure was also cached for ten minutes. | The [status endpoint](../../api/extension-status.js) returns 503, uncached, when it cannot finish the check. Pages remove the link only when the store confirms the listing is gone. Checkout still needs a positive answer. | Timeout, store error, consent page and interrupted response in the [Pro tests](../../scripts/pro.test.mjs). The install link stays on Home, Chrome and Pro after a 503. |
| With the “Coming soon” line gone, a signed-in visitor saw no upgrade button and no reason. “Refresh plan” could not recover. | [Pro](../../src/components/extension/ProAccount.tsx) explains that signup is unavailable. Refresh plan checks the store again. | The test starts with a failed check, then upgrades after Refresh plan. |
| The listed-store tests could pass before the check had answered. | They now wait for the response. | [Pro](../../scripts/pro.test.mjs) and [growth](../../scripts/growth.test.mjs) tests |
| The business guide's old title, “Save Hours Every Week”, was also stored in 23 prompt files. | [Prompt pages](../../src/components/prompt/PromptDetail.astro) read that title from the guide. Editing the files would have invalidated a Portuguese approval. | No built page contains the old title. |
| Two DALL-E pages rewritten in this PR presented it as a current tool. | They now say OpenAI retired it. [OpenAI lists](https://developers.openai.com/api/docs/deprecations) both models with a May 12, 2026 shutdown date. None of the nine templates names DALL-E, so they still work elsewhere. | Release check |

An independent review of the branch covered claims, code, the release path and consistency. A second pass tried to disprove each finding.

The claims edits had their own review: fidelity to the approval, accuracy against the templates, how each edit reads in place, technical effects and leftovers. It confirmed nine separate problems, all fixed. The main one was in my own proposal. Row 38 said the landing page prompt drafts headline variations, but the template asks for one headline.

## Approved copy

Approved December 30, 2026 PT. All of this is in the branch and none of it is live.

- **Business guide** — the title, description and meta description proposed in [Phase 5](11-phase-5.md#draft--needs-roshawns-review). All 20 time-saved estimates are gone, along with “No. 1 AI Tool”, “proven prompts” and the 30–60 minutes claim. New heading: “Why use ChatGPT for business tasks”.
- **Introductory guide** — the weekly promise is gone and the Phase 5 closing is in. DALL-E is no longer named as ChatGPT's image tool.
- **Best ChatGPT prompts post** — deleted the paragraph promising new, stress-tested prompts every week. All 177 prompts were added in three separate weeks.
- **ChatGPT vs Claude post** — removed the counts of 17 and 19 prompts (the library has 53 and 48) and “weekly” from the newsletter line.
- **DALL-E tool page** — “OpenAI retired DALL-E 2 and DALL-E 3 in May 2026. These prompts are plain descriptions, so you can paste them into the image tool you use now.” Meta description: “Copy storyboard, poster and mascot prompts written for DALL-E. OpenAI retired DALL-E in May 2026, so paste them into the image tool you use now.”
- **DALL-E art page** — the same notice. Meta description: “Art prompts written for DALL-E, for posters, icons, mascots and backgrounds. OpenAI retired DALL-E in May 2026, so paste them into a current image tool.”
- **DALL-E entry on the tools list** — “OpenAI's earlier image generation models, retired in May 2026”
- **Pro, when the store check fails** — “Pro signup is unavailable right now. Select Refresh plan to try again.”
- **Claims register** — 43 rows, listed with the old and new text in the [register](13-claims-register.md#applied). Two Midjourney templates lost `--q 2`, so the Chrome package version is now 1.2.1. The new package still has to be uploaded to the Chrome Web Store.

## Test results

Run locally on December 30, 2026 PT with Node 22, on the final code.

| Check | Result |
|---|---|
| Unit, browser, Chrome package and Pro tests | 180 of 180 passed (144, 24, 6 and 6) |
| Astro check | No errors or warnings, six existing hints |
| Default build | 285 pages, 282 sitemap URLs |
| Localization review build | 310 pages, 282 sitemap URLs |
| Production settings (store ID, Pro, Portuguese indexing) | 293 pages, 290 sitemap URLs |
| Indexing and localization guards | Passed, no warnings |
| [Release check](verify-release.mjs) against the production-settings build | 15 of 15 page checks passed. The other seven need the live domain. |
| [Template demo check](verify-editorial-demo.mjs) | 177 templates, 857 fields, 860 placements |

Two gaps remain. CI does not build the Portuguese and Pro combination that production uses, so I built and checked it locally. The real redirects can only be checked on the live domain.
