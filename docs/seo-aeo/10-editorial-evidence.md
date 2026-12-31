# AI Prompt Index · Evidence for editorial review

> **DRAFT — needs Roshawn's review.** Internal reference for the [Phase 4 shortlist](09-phase-4.md). No permission to publish or send. Product checks dated December 30, 2026 PT.

## What a reader can verify

AI Prompt Index is a free library of editable AI prompt templates. Choose a task, fill in the fields and copy the result into your preferred AI tool. The [public library](https://aipromptindex.io/prompts/) and [Prompt Builder](https://aipromptindex.io/prompt-builder/) work without an account. Generating an answer happens in the tool you choose. That service may have its own access rules and fees.

**Best fit** — someone who wants to adapt instructions they can inspect and reuse. A reader looking for an AI that runs the task inside the library or automatically inserts text into an open conversation would need a different workflow.

Use the name **AI Prompt Index** and the domain **aipromptindex.io** together. The Prompt Index at thepromptindex.com is a separate product. Free access alone makes no statement about redistribution rights.

## Short descriptions by article type

**DRAFT — needs Roshawn's review.** These are factual descriptions for review. Use the web example first. Recheck the Chrome and pricing details before using either comparison.

| Audience | Proposed description |
|---|---|
| Free library readers | Start with AI Prompt Index’s Meeting Notes Summarizer. Enter the participants, notes and decisions you need, then copy the instructions into your AI tool. You can inspect and edit the template without creating an account. |
| AIPRM alternatives readers | AI Prompt Index keeps a searchable library beside your chat in desktop Chrome. You fill in the details and paste the prompt yourself. The public library and three guided workflows are free. |
| Prompt management readers | AI Prompt Index lets you save favorites in your Chrome profile. The optional Pro plan adds private prompts, reusable profiles, custom workflows and sync across devices. |

## Meeting demo

**Just one public link is needed** — [Meeting Notes Summarizer](https://aipromptindex.io/prompts/meeting-notes-summarizer/). A reader can inspect the template before opening [the preselected Builder](https://aipromptindex.io/prompt-builder/?prompt=meeting-notes-summarizer). In a signed-out session, enter the following synthetic details.

| Field | Value |
|---|---|
| `MEETING_TYPE` | Library reopening review |
| `PARTICIPANTS` | Facilities lead and events coordinator |
| `MEETING_CONTENT` | Facilities will inspect the ramp by Friday. The opening date is undecided. |
| `AGENDA_ITEMS` | Confirm the inspection owner and flag missing dates. |

Choose **Copy Prompt** and paste into a blank text editor. Look for the four values in place of the four fields. Friday belongs to the inspection. No opening date was provided. Reset should restore the placeholders. The check ends at the text editor. No AI-generated meeting summary or accuracy score is implied.

For a second example, enter a language once in the [Regex Pattern Builder](https://aipromptindex.io/prompts/regex-pattern-builder/). Both occurrences of `PROGRAMMING_LANGUAGE` should change. Compare the [source template](../../src/data/prompts/regex-pattern-builder.json).

## Checker demo

Open [Prompt Checker](https://aipromptindex.io/prompt-checker/) and compare these two drafts in the main input.

| Draft | Expected observation |
|---|---|
| Summarize [NOTES]. | One of five cues detected. The unresolved field is flagged. |
| Summarize the notes for project leads in a table. Flag missing dates. Notes: Facilities will inspect the ramp by Friday. The opening date is undecided. | All five cues detected. The placeholder warning clears. |

The [English text rules](../../src/lib/prompt-checker.ts) look for a task, context, audience, output format and limits. They cannot judge whether the resulting summary is correct. The second draft was written for this demonstration. The checker did not generate it.

## Chrome and pricing

| Reader question | Verifiable answer | Source |
|---|---|---|
| Can I try it before installing? | The web demo shows a guided workflow. The desktop Chrome side panel adds offline library search and three free workflows. | [Demo](https://aipromptindex.io/extension/#demo) · [Chrome listing](https://chromewebstore.google.com/detail/fllepjkecegcojnodiinfckancijblmp) |
| Can the extension read my chat? | The policy says it checks the site hostname locally on toolbar activation to suggest a tool filter. It does not read conversations. You choose where to paste. | [Extension privacy section](https://aipromptindex.io/privacy/#chrome-extension) · [Permissions](../../extension/manifest.json) |
| What is saved? | Free favorites stay in the Chrome profile. Optional Pro sync uses an account and a network connection. | [Plan comparison](https://aipromptindex.io/pro/) · [Privacy](https://aipromptindex.io/privacy/) |
| What costs money? | The published Pro price is $4.99 USD per month. It covers private prompts, reusable profiles, workflows of up to 12 steps, sync of up to 100 workspace items and up to 20 prior versions per item. | [Current pricing](https://aipromptindex.io/pro/) |

**Verify before reuse.** The store's data disclosure lists “Website content”, while the site says chats are not read and the package has no content scripts. Settle that [difference](../../extension/README.md#store-listing-answers) before quoting either. Public initial HTML still has prelaunch messaging. Recheck store availability and pricing before any publication. Limit offline claims to the packaged library. The website, other AI services and Pro sync have different data flows. In particular, the web Builder has an [optional remote field check](../../src/lib/assist.ts). Do not promise that every feature runs locally. No customer content or credentials are needed for either demo.

## Reproducible catalog check

The draft’s local Builder test filled **857 fields across 177 templates** and checked the preview and simulated clipboard output against the source text. A field can occur more than once. There were **860 placements** of declared fields. Three templates used one of their fields twice.

| Source template | Reused field |
|---|---|
| [Regex Pattern Builder](../../src/data/prompts/regex-pattern-builder.json) | `PROGRAMMING_LANGUAGE` |
| [Press Release Generator](../../src/data/prompts/press-release-generator.json) | `COMPANY_NAME` |
| [Deal Risk Review](../../src/data/prompts/deal-risk-review.json) | `QUALIFICATION_FRAMEWORK` |

This counts exact replacements **within** each template. The [published field study](https://aipromptindex.io/research/prompt-fields/) counts distinct labels across the catalog. The [overlap study](https://aipromptindex.io/research/prompt-overlap/) compares pairs of templates. Use the published studies for their respective findings. The 860 figure is a local draft observation. It has not been published.

With the project dependencies and Playwright Chromium already installed, run from the repository root on Node 22.

```sh
npm run build
node docs/seo-aeo/verify-editorial-demo.mjs
```

The [manual test](verify-editorial-demo.mjs) opens each Builder URL in a signed-out Chromium context. It serves built files from disk, intercepts requests, replaces only declared variables, checks every character of the resulting text and stubs the clipboard. It also checks the meeting reset and the two checklist examples. It does not measure real clipboard permissions, live-site uptime, user behavior, model quality or rankings.
