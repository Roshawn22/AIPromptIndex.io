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

### Draft PR #60 · December 30, 2026 PT

All implementation rows are **draft only**. Release date, results and weekly verdicts are pending. Use the [Phase 2 evidence](07-phase-2.md) and refresh the pre-release window before evaluation.

| ID | Change and question IDs | Hypothesis and evaluation |
|---|---|---|
| 001 | Research schema, breadcrumbs and locale alternates · Q6, B1, B2 | Validate connected entities and correct alternates in rendered HTML and inspection reports. |
| 002 | WWW redirects · all | Test the root, nested pages, files and query preservation. Look for fewer duplicate hosts in Search Console. |
| 003 | Static Chrome links and launch messaging · Q6, B1 | Compare layout shifts and store clicks per extension visit. Verify the demo and unavailable-store fallback separately. |
| 004 | One DALL-E route consolidated, art collection narrowed · Q8 | Track total cluster clicks, impressions, copies and distinct art queries for at least four weeks. Check the former route for errors. |
| 005 | Writing category links · Q3 | Keep the guide and remover unchanged. Compare their combined clicks and copies to see whether demand recovers. |
| 006 | Primary name, About, original studies · B1, B2, Q4 | Measure correct attribution, mentions, citation URLs, study visits and independent links. |
| 007 | [Editorial coverage](09-phase-4.md#measure-experiment-007) · Q1, Q5, Q6, Q7 | December 30 PT baseline. Each question had 0/3 ChatGPT site citations. Research only. No submissions, messages or review requests. Track independent coverage separately from owned listings. |
| 008 | ChatGPT, writing and best prompts discovery · Q1, Q2, Q3 | Compare CTR at similar positions and copies per organic landing. Check shifts between related URLs. |
| 009 | Analytics fallback at 2.5 seconds · all | Check page view coverage, missing landing pages, duplicate events and performance. Treat a measurement change as a break in the GA4 series. |
| 010 | Utility pages remain excluded with follow enabled · all | Verify sitemap exclusion, no locale alternates, and no unexpected indexing. |

**Known confounder.** A release also submits every sitemap URL to IndexNow. Bing and other IndexNow engines may recrawl all pages at once, so log that time and do not credit a Bing change to one row alone.

For each row, log release time in PT, the prior 28 days, week 1, week 2, changes versus the previous run, sample size, possible confounders and a decision. A sustained improvement in both weekly comparisons is required. A low-volume or mixed result remains inconclusive.
