# SEO reports and provider setup

Use Google Search Console for Google search performance, GA4 for on-site behavior and Bing Webmaster Tools for Bing search. Use OpenSEO and Ahrefs for research. Ahrefs Web Analytics runs independently of the Ahrefs API. IndexNow runs after production release.

## GitHub Actions

The daylight saving time gate selects one 7 AM Pacific run. Local npm shortcuts perform a subset of the work.

| Workflow | Schedule | Sources |
|---|---|---|
| `seo-data-pull.yml` | Daily | GSC, GA4, Bing, OpenSEO, Ahrefs Site Explorer and Brand Radar |
| `seo-weekly.yml` | Mondays | OpenSEO research, Ahrefs Site Explorer, deep backlinks, Brand Radar, Site Audit overview and Rank Tracker |
| `seo-monthly.yml` | First day | OpenSEO snapshot. Preflight disables Ahrefs Batch Analysis. |

Daily and weekly jobs request Ahrefs during preflight. Each operation depends on its own access and balance checks. Keep Site Audit in overview mode for scheduled runs. The custom prompt schedule in Brand Radar determines how often new observations are collected.

The weekly job generates keyword gaps and rank suggestions together with the competitor rankings. Daily jobs generate suggestions from their own available inputs. Private weekly data does not pass through a public cache.

## Credentials and spending

Store secrets in Actions or an ignored local environment file. Never commit values, unencrypted reports, or the age identity.

- Google requires `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SEARCH_CONSOLE_PROPERTY` and `GOOGLE_ANALYTICS_PROPERTY_ID`. Production uses the separate public measurement ID.
- Bing uses `BING_WEBMASTER_API_KEY`.
- Ahrefs uses `AHREFS_API_TOKEN`, `AHREFS_SITE_AUDIT_PROJECT_ID` and `AHREFS_RANK_TRACKER_PROJECT_ID`. Use the subscription and remaining workspace units returned by the API for that token.
- Hosted OpenSEO uses `OPENSEO_API_KEY`. Direct DataForSEO is an alternate implementation with separate billing. A hosted key takes priority.
- Hosted pulls require a private `OPENSEO_CREDIT_GUARD` JSON secret in Actions or the same local environment variable. Use integer credits for `reserve` (round purchased credits up), `balance` (verified combined ceiling) and an ISO timestamp for `expires` before the next renewal, within 31 days. Verify against Billing and the connected workspace. Renew after checking each cycle. Never commit the real values.
- The baseline, backlink and optional research requests check hosted `whoami` before each metered call. A missing or expired guard, increased balance, unexpected drop of 1,000 credits between calls, or 1,000 or fewer credits above the reserve stops further requests in that pull. Review private warnings and coverage. Actions cannot fall back to direct DataForSEO billing.
- A balance check cannot reserve credits against concurrent use or detect every change in the purchased balance. Keep `OPENSEO_ENABLE_RESEARCH` off (the local and Actions default) unless the provider can enforce included-only spending and the workload fits the available allowance. Disabling automatic reload alone still allows spending prepaid credits.
- Hosted weekly research uses at most eight unique seeds, five per batch, one competitor discovery request and up to five competitor ranking requests. It uses the default US English market unless configured otherwise. Provider costs vary. A missing cost is unknown.

## Interpreting coverage

Before encryption each job checks the reports in the dated directory. Missing, malformed, stale, incomplete and unexpectedly empty reports produce an Actions warning. The details stay in `report-coverage.json` inside the encrypted artifact. A successful workflow can still contain data gaps. Check this file before relying on the analysis.

The gap report requires a valid own-site sample and ranked competitor terms. It filters for prompt intent and volume of at least 50. An unavailable comparison has a null summary. A valid comparison can have zero matching gaps. Positions and estimated traffic come from a sample. Check page-by-query rows in GSC before proposing new pages.

The default comparison uses the same provider for both samples. For a deliberate manual comparison, place the provider-specific competitors and competitor-keywords files and the chosen own-site keywords file in a private dated directory. Set `SEO_GAP_BASELINE` to `openseo` or `ahrefs`. Mixed-provider results are marked partial. Verify market and dates independently.

## Local commands

- `npm test` runs offline regression tests.
- `npm run seo:verify:setup` probes configured services. Keep its output private.
- `npm run seo:pull:daily` and `npm run seo:pull:all` use GSC, GA4, OpenSEO and the brief. These shortcuts omit Bing and Ahrefs.
- `npm run seo:pull:weekly` runs the OpenSEO baseline and weekly research. Use `npm run seo:keyword-gaps` for a local comparison after pulling inputs.
- `npm run seo:pull:monthly` runs the OpenSEO baseline.
- `node scripts/seo/report-coverage.mjs weekly --date=YYYY-MM-DD` checks an existing private directory. Use `daily` or `monthly` for the other report sets.

Legacy Semrush commands, including the hybrid shortcut, are outside the scheduled stack.
