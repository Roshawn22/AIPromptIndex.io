# AI Prompt Index

[Add to Chrome](https://chromewebstore.google.com/detail/ai-prompt-index/fllepjkecegcojnodiinfckancijblmp) · [Try the demo](https://aipromptindex.io/extension/?utm_source=github&utm_medium=referral&utm_campaign=chrome_launch#demo) · [Browse all prompts](https://aipromptindex.io/)

## Keep the next prompt beside your chat

Open **Workflows → Turn meeting notes into a follow-up** in the Chrome side panel. Start with a summary, then ask your chat to quote the line that supports each owner and deadline. Once you’ve checked the answers, copy the final prompt to draft an email.

The free library includes 177 templates and three guided workflows for meetings, writing and studying. You can search offline without an account. The extension never reads your conversation. You choose what to paste and send. Optional Pro features include private prompts and sync.

## Inside 177 AI prompt templates

How many templates ask about the audience? An exact match for `AUDIENCE` finds **10**. Counting `TARGET_AUDIENCE`, `AUDIENCE_TYPE` and `AUDIENCE_DESCRIPTION` too brings the count to **18**. The [Python notebook](docs/prompt-fields.ipynb) shows all eight additional cases so you can decide which ones belong together.

Our December 19, 2026 catalog snapshot contains 857 fields. Of 602 distinct field names, 491 occur in just one template. These counts describe the templates themselves. The study includes no user entries or model ratings.

[Read the study](https://aipromptindex.io/research/prompt-fields/?utm_source=github&utm_medium=referral&utm_campaign=prompt_fields) · [Run in Colab](https://colab.research.google.com/github/Roshawn22/AIPromptIndex.io/blob/main/docs/prompt-fields.ipynb) · [Download CSV](https://aipromptindex.io/research/prompt-fields/2026-12-19.csv) · [Download JSON](https://aipromptindex.io/research/prompt-fields/2026-12-19.json)

## Eight copy-ready prompts

Pick a task below. Open **Customize** to fill in the fields in your browser, or copy the code block and replace the listed fields yourself. Leave other bracketed examples intact. In the flashcard template, for instance, `[X]` and `[Y]` show the model how to phrase a comparison.

Have your own draft? The [free prompt checker](https://aipromptindex.io/prompt-checker/) looks for five common instructions and flags unfilled fields. Try the meeting example below, add a reader and an output format, then compare the two versions. The check runs locally in your browser.

| Task | Category | Suggested tool |
| --- | --- | --- |
| [Decide whether to start a customer pilot](#meeting-agenda-facilitator) | Business | Gemini |
| [Outline a practical article](#blog-post-outline-generator) | Writing | ChatGPT |
| [Test a function before changing it](#cursor-test-writer) | Coding | Cursor |
| [Find patterns in survey responses](#customer-survey-analyzer) | Data analysis | Claude |
| [Plan a month of posts](#social-media-content-calendar) | Marketing | Gemini |
| [Design six related icons](#isometric-icon-set-generator) | Image generation | DALL-E |
| [Turn study notes into flashcards](#flashcard-generator) | Education | ChatGPT |
| [Draft a scene around a turning point](#fiction-scene-writer) | Creative | Claude |

<a id="meeting-agenda-facilitator"></a>

## Meeting Agenda and Facilitator Guide

[Customize](https://aipromptindex.io/prompt-builder/?prompt=meeting-agenda-facilitator) · [Original prompt](https://aipromptindex.io/prompts/meeting-agenda-facilitator/) · [Source JSON](src/data/prompts/meeting-agenda-facilitator.json)

**Fields**  `[MEETING_DURATION]`, `[MEETING_TYPE]`, `[PARTICIPANT_COUNT]`, `[MEETING_OBJECTIVE]`, `[ATTENDEE_ROLES]`

```text
You are a professional meeting facilitator. Create a detailed agenda and facilitation guide for a [MEETING_DURATION] [MEETING_TYPE] meeting with [PARTICIPANT_COUNT] participants. The meeting objective is [MEETING_OBJECTIVE]. Attendees include [ATTENDEE_ROLES]. For each agenda item, provide: the topic, time allocation, the facilitator's talking points, discussion questions to pose, expected outcomes or decisions, and who should lead that section. Also include: a pre-meeting preparation checklist for attendees, ice-breaker or warm-up activity appropriate to the group, parking lot strategy for off-topic items, and a post-meeting follow-up template with action items format. Ensure the agenda leaves 10% buffer time for overruns.
```

Try a 30-minute meeting with six people and a yes-or-no decision. Check that the agenda reserves three minutes for overruns and gives someone ownership of the decision.

<a id="blog-post-outline-generator"></a>

## Blog Post Outline Generator

[Customize](https://aipromptindex.io/prompt-builder/?prompt=blog-post-outline-generator) · [Original prompt](https://aipromptindex.io/prompts/blog-post-outline-generator/) · [Source JSON](src/data/prompts/blog-post-outline-generator.json)

**Fields**  `[WORD_COUNT]`, `[TOPIC]`, `[AUDIENCE]`

```text
You are an expert content strategist. Create a detailed blog post outline for a [WORD_COUNT]-word article about [TOPIC] targeting [AUDIENCE]. The outline should include a compelling headline, an introduction hook, 5-7 main sections with subpoints, a conclusion with a call to action, and suggested internal linking opportunities. For each section, provide a one-sentence summary of the key argument or information to cover. Ensure the structure follows SEO best practices with a logical flow that keeps readers engaged.
```

Try a 900-word guide to reading a water bill for first-time renters. Check that each section answers a different reader question.

<a id="cursor-test-writer"></a>

## Cursor Test Writer

[Customize](https://aipromptindex.io/prompt-builder/?prompt=cursor-test-writer) · [Original prompt](https://aipromptindex.io/prompts/cursor-test-writer/) · [Source JSON](src/data/prompts/cursor-test-writer.json)

**Fields**  `[LANGUAGE]`, `[TEST_FRAMEWORK]`, `[FUNCTIONALITY]`, `[PROJECT_TYPE]`, `[CODE_BLOCK]`, `[COVERAGE_TARGET]`

```text
Write a regression test in [TEST_FRAMEWORK] for this [LANGUAGE] code in a [PROJECT_TYPE] project.

Expected behavior: [FUNCTIONALITY]
Current code:
[CODE_BLOCK]

First show a minimal test that distinguishes the expected behavior from the current one. Include the run command, expected value and actual value you predict. Wait for me to confirm the failure before changing the implementation. If the code already matches the requirement, say so.

After confirmation, propose the smallest fix and tests on both sides of the boundary. Keep the original assertion. Treat [COVERAGE_TARGET] as a goal and only report coverage or test results you actually measured.
```

Try a free shipping threshold of 5,000 cents with a function that checks `cents > 5000`. Confirm the failure at exactly 5,000 before accepting a fix. Then check 4,999 and 5,001.

<a id="customer-survey-analyzer"></a>

## Customer Survey Response Analyzer

[Customize](https://aipromptindex.io/prompt-builder/?prompt=customer-survey-analyzer) · [Original prompt](https://aipromptindex.io/prompts/customer-survey-analyzer/) · [Source JSON](src/data/prompts/customer-survey-analyzer.json)

**Fields**  `[COMPANY_NAME]`, `[BUSINESS_TYPE]`, `[SURVEY_DATA]`

```text
You are a market research analyst specializing in customer insights. Analyze the following customer survey responses for [COMPANY_NAME], a [BUSINESS_TYPE]: [SURVEY_DATA]. Produce a comprehensive analysis report including: 1) Overall sentiment breakdown (positive, neutral, negative) with percentages, 2) Top 5 themes identified from open-ended responses with representative quotes, 3) Net Promoter Score interpretation if applicable, 4) Customer satisfaction drivers ranked by frequency and impact, 5) Pain points and friction areas categorized by severity, 6) Demographic or segment-based patterns in responses, 7) Comparison to industry benchmarks where possible, 8) Five specific, actionable recommendations prioritized by expected impact and implementation effort. Use data-driven language and support every insight with specific response references.
```

Use anonymized responses with stable row IDs. Trace each quote to its source and skip any score the data cannot support.

<a id="social-media-content-calendar"></a>

## 30-Day Social Media Content Calendar

[Customize](https://aipromptindex.io/prompt-builder/?prompt=social-media-content-calendar) · [Original prompt](https://aipromptindex.io/prompts/social-media-content-calendar/) · [Source JSON](src/data/prompts/social-media-content-calendar.json)

**Fields**  `[BRAND_NAME]`, `[BUSINESS_TYPE]`, `[PLATFORMS]`, `[AUDIENCE]`

```text
You are a social media strategist with 10 years of experience. Create a 30-day content calendar for [BRAND_NAME], a [BUSINESS_TYPE], posting on [PLATFORMS]. The target audience is [AUDIENCE]. For each day, provide: the platform, content type (carousel, reel, story, text post, etc.), a headline or hook, a brief content description, relevant hashtags (5-8), and the best posting time. Mix educational content (40%), entertaining content (30%), and promotional content (30%). Include at least 2 trending format ideas and 3 user-generated content prompts. Format as a structured table.
```

Try a neighborhood bike shop planning spring repairs. Check for 12 educational, 9 entertaining, and 9 promotional posts. Treat posting times as hypotheses to test.

<a id="isometric-icon-set-generator"></a>

## Isometric Icon Set Generator

[Customize](https://aipromptindex.io/prompt-builder/?prompt=isometric-icon-set-generator) · [Original prompt](https://aipromptindex.io/prompts/isometric-icon-set-generator/) · [Source JSON](src/data/prompts/isometric-icon-set-generator.json)

**Fields**  `[ICON_THEME]`, `[ICON_SUBJECTS]`, `[COLOR_SCHEME]`, `[USE_CASE]`

```text
A set of 6 isometric 3D icons for [ICON_THEME] displayed in a 2x3 grid on a clean white background. Each icon represents: [ICON_SUBJECTS]. Style: smooth rounded edges, [COLOR_SCHEME] color palette with subtle gradient shading. Consistent 30-degree isometric angle across all icons. Soft drop shadows for depth. Minimal detail, clean geometric shapes. Each icon sits on a small circular platform. Cohesive design language suitable for a modern [USE_CASE]. Vector-quality rendering, flat background, no text.
```

Name exactly six subjects. Check the grid, lighting, and viewing angle before asking for another set.

<a id="flashcard-generator"></a>

## Flashcard Generator

[Customize](https://aipromptindex.io/prompt-builder/?prompt=flashcard-generator) · [Original prompt](https://aipromptindex.io/prompts/flashcard-generator/) · [Source JSON](src/data/prompts/flashcard-generator.json)

**Fields**  `[NUM_CARDS]`, `[SUBJECT]`, `[TOPIC]`, `[SOURCE_MATERIAL]`, `[DIFFICULTY]`

```text
You are a study skills expert who creates highly effective flashcards based on cognitive science principles (active recall, spaced repetition, and elaborative interrogation). Generate a set of [NUM_CARDS] flashcards from the following study material:

Subject: [SUBJECT]
Topic: [TOPIC]
Source Material: [SOURCE_MATERIAL]
Difficulty Level: [DIFFICULTY]

For each flashcard:
- Front: Write a clear, focused question that tests one specific concept (avoid questions that can be answered with a simple yes/no)
- Back: Provide a concise but complete answer, followed by a one-sentence 'memory hook' (mnemonic, analogy, or connection) to aid retention
- Tag: Categorize each card by subtopic for organized study sessions

Flashcard types to include (mix these throughout the set):
- Definition cards: 'What is [term]?'
- Process cards: 'What are the steps of [process]?'
- Comparison cards: 'How does [X] differ from [Y]?'
- Application cards: 'In what situation would you use [concept]?'
- Why cards: 'Why does [phenomenon] occur?'

After generating all cards, provide:
- A recommended study schedule using spaced repetition intervals (Day 1, Day 3, Day 7, Day 14, Day 30)
- 3 self-testing strategies beyond simple card flipping
- Which 5 cards are the highest priority based on exam likelihood
```

Start with a short passage and request five cards. Verify that each card tests one idea and that the passage supports the answer.

<a id="fiction-scene-writer"></a>

## Fiction Scene Writer with Sensory Detail

[Customize](https://aipromptindex.io/prompt-builder/?prompt=fiction-scene-writer) · [Original prompt](https://aipromptindex.io/prompts/fiction-scene-writer/) · [Source JSON](src/data/prompts/fiction-scene-writer.json)

**Fields**  `[SCENE_LENGTH]`, `[SETTING]`, `[CHARACTER_DESCRIPTION]`, `[MOOD]`, `[PLOT_POINT]`, `[POV]`, `[TENSE]`

```text
You are a published fiction author known for vivid, immersive prose. Write a [SCENE_LENGTH]-word scene set in [SETTING] featuring [CHARACTER_DESCRIPTION]. The scene should convey the mood of [MOOD] and advance the following plot point: [PLOT_POINT]. Use all five senses in your descriptions. Include at least one line of dialogue that reveals character. Vary your sentence structure between short punchy sentences and longer flowing ones. Avoid cliches and purple prose. Write in [POV] point of view, [TENSE] tense.
```

Try a station platform just after the last train leaves. Check that the action changes what a character can do next.

## Source and attribution

Roshawn Franklin maintains [AI Prompt Index](https://aipromptindex.io/). The prompt blocks above reproduce the corresponding [catalog entries](src/data/prompts/) verbatim. Each template links to its own page for examples and usage tips.

To explore the full set, [browse by category](https://aipromptindex.io/categories/) or read the [machine-readable catalog](https://aipromptindex.io/catalog.json).
