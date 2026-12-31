# Claims register

December 30, 2026 PT · Found during the [Phase 6 pre-release review](12-phase-6.md)

**All 114 rows have been addressed.** [PR #60](https://github.com/Roshawn22/AIPromptIndex.io/pull/60) shipped rows 1 to 47 except the four Portuguese rows. [PR #62](https://github.com/Roshawn22/AIPromptIndex.io/pull/62) shipped those four and rows 48 to 97. [PR #63](https://github.com/Roshawn22/AIPromptIndex.io/pull/63) covers [rows 98 to 114](#rows-98-to-114).

About 50 weaker claims remain on the site and are not listed, mostly “dramatically”, “proven” and “optimized”. Three outreach drafts in `docs/` still call the ChatGPT post “tested”. Correct those before sending any.

## Rows 1 to 47

“Before” quotes the old text. The wording is as approved unless the row says otherwise.

### Testing and experience claims

| # | Where | Before | Now |
|---:|---|---|---|
| 1 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | 25 Best ChatGPT Prompts for 2026 — Tried, Tested & Ready to Copy | The article lists 17. Title: “17 ChatGPT Prompts for Work, Study and Creative Projects”. Meta title: “17 Free ChatGPT Prompts for 2026”. Description: “Seventeen ChatGPT prompts from our library, grouped by use case.” Meta description: “Copy 17 free ChatGPT prompts for writing, business, coding, study and creative work. Fill in the bracketed details with your own.” |
| 2 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | We spent the last year stress-testing prompts | “These 17 prompts cover business, writing, marketing, education, coding, creative work and data analysis.” The post is dated the day the library launched. |
| 3 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | This is the prompt that started our library. | Deleted. |
| 4 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | a year of running our library's prompts through both | “This guide covers differences to look for when you try the same prompt in both tools. Run your own comparison before choosing one.” |
| 5 | [chatgpt-for-business.md](../../src/data/guides/chatgpt-for-business.md) | 20 prompts I actually use | “Here are 20 prompts, organized by department.” |
| 6 | [chatgpt-for-business.md](../../src/data/guides/chatgpt-for-business.md) | I've watched a lot of teams | “These habits make a business prompt easier to check and reuse:” |
| 7 | [chatgpt-for-business.md](../../src/data/guides/chatgpt-for-business.md) | quietly become the default tool for all three | “Many business tasks involve communicating, analyzing and deciding. ChatGPT can help draft material for each.” Deleted the “pulling away” comparison and the next paragraph, which depended on it. |
| 8 | [chatgpt-for-business.md](../../src/data/guides/chatgpt-for-business.md) | tuned for ChatGPT (GPT-4o or newer) | “These prompts were written for ChatGPT. You can also try them in Claude or Gemini.” |
| 9 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | After working with thousands of prompts | “Check your draft for these common mistakes:” The library has 177 prompts. |
| 10 | [index.astro](../../src/pages/index.astro) | A curated list of tested prompts | “ChatGPT prompts for writing, business, coding and study, grouped by task.” |
| 11 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | battle-tested across real campaigns | “These ChatGPT marketing prompts cover social media planning, content calendars, Google Ads, SEO and landing pages. Fill in your audience and offer, then check each claim before publishing.” |
| 12 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | Each prompt is tested and ready to paste into your IDE. | Deleted the sentence. |
| 13 | [audience-pages.json](../../src/data/seo/audience-pages.json) | tested across multiple AI tools | Deleted the sentence. |
| 14 | [audience-pages.json](../../src/data/seo/audience-pages.json) | designed by SEO practitioners | “These prompts help you group keywords, outline articles and draft meta descriptions. Check their suggestions against your own search data.” |
| 15 | [landing-page-copy-generator.json](../../src/data/prompts/landing-page-copy-generator.json) | A/B tested across thousands of landing pages | Deleted the clause, the “final conversion barrier” sentence and “proven” in the description and meta description. |

### Descriptions that do not match the prompts

| # | Where | Before | Now |
|---:|---|---|---|
| 19 | [remove-ai-slop-from-writing.md](../../src/data/guides/remove-ai-slop-from-writing.md) | examples and commentary here are my own | “Some examples are taken or adapted from that project.” At least one before and after pair matches the credited source word for word. |
| 20 | [midjourney-prompt-guide.md](../../src/data/guides/midjourney-prompt-guide.md) | 10 Prompt Examples from the Library | Heading: “10 short prompt examples”. Intro: “These short examples are written for this guide. Each links to a longer template in the library, and some of those were written for other image tools.” |
| 21 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | It specifies subject line, preview text, body sections, and CTA placement | “It asks for three subject lines, three story summaries, a deep-dive section, quick tips and a sign-off question.” |
| 22 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | rival what a consulting firm might deliver | “The SWOT Analysis Generator combines a role (management consultant), a format (SWOT quadrants plus a TOWS matrix) and a request for the top three priorities.” |
| 23 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | because Claude uses it | Deleted the paragraph. |
| 24 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | We build every prompt in our library for the model that suits it best | “Each prompt in our library is filed under one tool. You can browse by tool:” |
| 25 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | Midjourney remains the gold standard | “These Midjourney prompts cover portraits, book and album covers, logos, architecture, thumbnails and illustration. Expect to run a few versions and change one detail at a time.” |
| 26 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | Each prompt includes recommended negative prompts and sampler settings | Deleted the sentence. |
| 27 | [index.astro](../../src/pages/index.astro) | one or two per category | “Sixteen fill-in-the-blank prompts across all eight categories.” |
| 28 | [index.astro](../../src/pages/index.astro) | Portraits, fantasy scenes, product shots, and photorealistic images. | “Food photos, fantasy landscapes, character sheets, interiors and pixel art.” |

### Statistics and research without a source

| # | Where | Before | Now |
|---:|---|---|---|
| 29 | [meeting-agenda-facilitator.json](../../src/data/prompts/meeting-agenda-facilitator.json) | $37 billion annually | Deleted the sentence, including the stated root cause. |
| 30 | [course-curriculum-designer.json](../../src/data/prompts/course-curriculum-designer.json) | $350 billion | Deleted the sentence, including the 15% completion rate. |
| 31 | [resume-rewriter-ats-optimized.json](../../src/data/prompts/resume-rewriter-ats-optimized.json) | 40% better | “Add a number only when you can support it.” |
| 32 | [customer-testimonial-writer.json](../../src/data/prompts/customer-testimonial-writer.json) | 2-3x more believable | “Use a number only if the customer supplied it.” |
| 33 | [tiktok-video-script-creator.json](../../src/data/prompts/tiktok-video-script-creator.json) | 40% of viewers | “Visual cues and text overlay strategies are included because some viewers watch without sound.” |
| 34 | [job-description-writer.json](../../src/data/prompts/job-description-writer.json) | Research shows | Deleted the sentence. The one before it already says the prompt separates essential from preferred qualifications. |
| 35 | [structured-interview-kit.json](../../src/data/prompts/structured-interview-kit.json) | most reliable predictors of job performance | Deleted the clause. |

### Results the site cannot promise

| # | Where | Before | Now |
|---:|---|---|---|
| 36 | [audience-pages.json](../../src/data/seo/audience-pages.json) | Save hours of prep time. | Deleted, and “generate entire lesson plans in minutes” is now “draft lesson plans”. Removed the same promise from seven prompt descriptions: both lesson plan prompts, newsletter content, press release, podcast show notes, persuasive email and real estate market analysis. |
| 37 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | passes ATS filters | “This prompt rewrites resume bullets around a job description and your target keywords. Check the exported text before you apply.” |
| 38 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | the difference between a 1% and a 5% conversion rate | “This prompt drafts a headline, a hero section, feature blocks and calls to action for you to edit.” **Differs from the approved text,** which said “headline variations”. The template asks for one headline. |
| 39 | [product-description-writer.json](../../src/data/prompts/product-description-writer.json) | both rank in search | “It produces descriptions with your target keyword, benefit bullets and a call to action.” Deleted the next sentence, which repeated the list. |
| 40 | [copilot-error-handler-generator.json](../../src/data/prompts/copilot-error-handler-generator.json) | never leak internal details | “It asks for consistent error responses across your entire API, proper logging for debugging, and user-facing messages that leave out internal details (review them before release).” |
| 41 | [cursor-migration-helper.json](../../src/data/prompts/cursor-migration-helper.json) | nothing is lost or corrupted | “Along with validation queries to check for missing or changed rows.” |
| 42 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | The “Task Type, Better Model, Why” table | Deleted the table and its heading. Trimmed the description and meta description, which promised that section. |

### Out-of-date tool details

| # | Where | Before | Now |
|---:|---|---|---|
| 43 | [mj-album-cover-designer.json](../../src/data/prompts/mj-album-cover-designer.json) | --q 2 | Removed `--q 2` here and in `mj-architecture-visualizer.json`. These changes were included in Chrome package 1.2.1. Midjourney’s documentation blocks automated reads, so I relied on the site’s own guide. The parameter is optional. |
| 44 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | --quality for detail level | Deleted the clause. The answer now ends with a link to the Midjourney guide. |
| 45 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | The GPT-4o model is fast and capable for everyday work | Deleted the sentence, and “the most widely used AI tool” with the plugin claim beside it. |
| 46 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | SDXL is the best general-purpose model. | “Start with the model you have installed.” |

## Portuguese rows

Two AI reviewers checked these at Roshawn's direction. No human reader has. The [review record](../localization/pt-br-pilot.md#review-and-publishing-gate) says how it was done.

| # | Page | English change | Portuguese change |
|---:|---|---|---|
| 16 | [Free AI prompts](../../src/data/seo/bestof-pages.json) | The intro no longer says every prompt was tested on free plans: “These templates are free to copy without an account. Paste them into the AI tool you already use. Free plans have their own limits, so start with a short input.” The description, meta description and two FAQ answers made the same claim and changed too. | “Copie estes prompts de graça, sem criar conta. Cole-os na ferramenta de IA que você já usa. Os planos gratuitos têm limites próprios, então comece com um texto curto.” New description: “Prompts de IA para ChatGPT, Claude, Gemini e outras ferramentas de IA. Copie de graça, sem criar conta.” |
| 17 | [Best AI prompts](../../src/data/seo/bestof-pages.json) | Deleted “reviewed by our editors before it is published” and the matching line about reader submissions. | No matching line |
| 18 | [Best AI prompts](../../src/data/seo/bestof-pages.json) | “Try a prompt in more than one AI tool.” Deleted “highly-rated”, “proven” and “Community-curated”. | No matching line |
| 47 | [Gemini prompts](../../src/data/seo/bestof-pages.json) | “Gemini 2.5” is now “Gemini”. Free-plan answer: “Google offers a free tier and paid plans. Check Google's current plan page for models and limits.” Two mentions of ChatGPT plugins are gone, for the reason in row 96. | “…que já está no Gmail, no Docs, no Sheets e no Drive.” |
| New | [Prompt templates](../../src/data/seo/bestof-pages.json) | Deleted the sentence saying the templates were tested across ChatGPT, Claude and Gemini, and “proven”. | “estruturas com campos em branco” |

The review also found problems that were already live in Portuguese. All are fixed:

- The best AI prompts page called itself the complete library. It lists 18 of 177 prompts, so it now says it is a selection.
- The Gemini page's search title promised a guide the Portuguese page does not have. It is now “Melhores prompts para Gemini em 2026”.
- “Ao vivo” (a live broadcast) is now “em tempo real” for web search. “Modelos”, which can read as AI models, is now “prompts” on the free prompts page.

The Spanish and French drafts still carry the old claims. They are not published, and the localization check now warns that they are out of date.

## Rows 48 to 97

Applied as proposed unless listed under [differences](#differences-from-the-proposals).

### Descriptions that do not match the prompts

| # | Where | Before | Change |
|---:|---|---|---|
| 48 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | headline options | Change to “a headline”. The template asks for one. |
| 49 | [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | body sections, and call to action | Delete “call to action”. The template has none. |
| 50 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | industry, product, existing customer data, and goals | “It asks for the product name, a description and the market segment.” |
| 51 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | providing your domain, niche, and competitors | “It asks for your website, business type and audience, and tells the model to leave missing search figures blank.” |
| 52 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | cover photorealistic portraits, fantasy art | Delete the sentence. The set has no portraits. |
| 53 | [audience-pages.json](../../src/data/seo/audience-pages.json) | technical audits, and link building strategies | End at “covering keyword research and content optimization.” |
| 54 | [bestof-pages.json](../../src/data/seo/bestof-pages.json) | photorealistic images, fantasy art, product concepts | Delete “fantasy art, product concepts” here and the same pair in the meta description. |
| 55 | [bestof-pages.json](../../src/data/seo/bestof-pages.json) | negative prompts for portraits, anime | Delete “and negative prompts”, “portraits” and “Copy settings for 2026.” |
| 56 | [freelance-rate-calculator.json](../../src/data/prompts/freelance-rate-calculator.json) | Get cost analysis, market comparison, and rate negotiation scripts. | Delete the sentence. |
| 57 | [book-cover-designer.json](../../src/data/prompts/book-cover-designer.json) | Use the --tile flag | Delete the tip. That flag makes seamless patterns. |

### Statistics, research and rankings without a source

| # | Where | Before | Change |
|---:|---|---|---|
| 58 | [concept-explainer-for-kids.json](../../src/data/prompts/concept-explainer-for-kids.json) | which research shows dramatically improves retention | Delete the clause. |
| 59 | [job-description-writer.json](../../src/data/prompts/job-description-writer.json) | the single biggest factor in application rates | Delete the clause. |
| 60 | [user-story-writer.json](../../src/data/prompts/user-story-writer.json) | the leading cause of sprint scope creep and rework | Delete the clause. |
| 61 | [flashcard-generator.json](../../src/data/prompts/flashcard-generator.json) | far more effective than what students typically create | Delete the clause. |
| 62 | [okr-framework-generator.json](../../src/data/prompts/okr-framework-generator.json) | most OKR implementations fail | Delete the clause. |
| 63 | [ab-test-design-analyzer.json](../../src/data/prompts/ab-test-design-analyzer.json) | Most A/B tests fail not because | Delete the first and last sentences. |
| 64 | [pricing-strategy-advisor.json](../../src/data/prompts/pricing-strategy-advisor.json) | Pricing is the most impactful lever | Delete the sentence. |
| 65 | [linkedin-post-generator.json](../../src/data/prompts/linkedin-post-generator.json) | LinkedIn has become the most important platform | Delete the sentence and the mention of LinkedIn’s algorithm. |
| 66 | [linkedin-post-generator.json](../../src/data/prompts/linkedin-post-generator.json) | Post between 8-10 AM | Delete the tip. In the next one, delete “to boost algorithm distribution”. |
| 67 | [startup-pitch-one-pager.json](../../src/data/prompts/startup-pitch-one-pager.json) | top accelerators like Y Combinator and Techstars recommend | Delete the clause, or link their guidance. |
| 68 | [content-gap-analyzer.json](../../src/data/prompts/content-gap-analyzer.json) | SEO agencies charge thousands of dollars | Delete the sentence. |
| 69 | [midjourney-prompt-guide.md](../../src/data/guides/midjourney-prompt-guide.md) | running 5-10 iterations | Delete the sentence. |
| 70 | [index.astro](../../src/pages/index.astro) | the two most-used general AI assistants | “See how prompting style changes.” |
| 71 | [index.astro](../../src/pages/index.astro) | 'Best ChatGPT Prompts for 2026' | Card title: “17 Free ChatGPT Prompts for 2026”, to match the post. |

### Results the site cannot promise

| # | Where | Before | Change |
|---:|---|---|---|
| 72 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | these prompts will save you hours | Delete the sentence. |
| 73 | [audience-pages.json](../../src/data/seo/audience-pages.json) | consistently save educators the most time | Delete the sentence, along with “save prep time” and “to save administrative time” on the same page. |
| 74 | [dalle-infographic-designer.json](../../src/data/prompts/dalle-infographic-designer.json) | would take a graphic designer hours | Delete the clause. |
| 75 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | to pass automated screening systems | Delete the sentence. |
| 76 | [resume-rewriter-ats-optimized.json](../../src/data/prompts/resume-rewriter-ats-optimized.json) | to pass ATS systems and land more interviews | Delete the phrase. |
| 77 | [resume-achievement-rewriter.json](../../src/data/prompts/resume-achievement-rewriter.json) | even estimates make bullets dramatically stronger | Delete the clause. It also conflicts with row 31. |
| 78 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | getting dramatically better results | Delete “dramatically”. Also delete “dramatically” where it promises better output later in the guide. |
| 79 | [audience-pages.json](../../src/data/seo/audience-pages.json) | comply with fair housing guidelines | Delete the clause. A prompt cannot guarantee compliance. |
| 80 | [open-house-follow-up-email.json](../../src/data/prompts/open-house-follow-up-email.json) | that convert visitors to buyers | Delete the phrase. |
| 81 | [freelance-proposal-writer.json](../../src/data/prompts/freelance-proposal-writer.json) | boost your project win rate | Delete the phrase and “winning”. |
| 82 | [tiktok-video-script-creator.json](../../src/data/prompts/tiktok-video-script-creator.json) | the patterns that drive viral reach | Delete the phrase, and “viral” in the meta description. |
| 83 | [youtube-video-script-writer.json](../../src/data/prompts/youtube-video-script-writer.json) | to grow your channel faster | Delete the phrase and “optimized for the YouTube algorithm”. |
| 84 | [landing-page-copy-generator.json](../../src/data/prompts/landing-page-copy-generator.json) | CTAs that drive sign-ups | Delete “that drive sign-ups” and “high-converting”. |
| 85 | [sales-outreach-email-sequence.json](../../src/data/prompts/sales-outreach-email-sequence.json) | high-converting B2B sales | Delete “high-converting” and “with psychological triggers”. |
| 86 | [persuasive-email-copywriter.json](../../src/data/prompts/persuasive-email-copywriter.json) | high-converting marketing emails | Delete “high-converting” and “that drive clicks”. |
| 87 | [press-release-generator.json](../../src/data/prompts/press-release-generator.json) | more likely to get picked up by media outlets | Delete the clause. |
| 88 | [audience-pages.json](../../src/data/seo/audience-pages.json) | cold emails that actually get replies | Delete “that actually get replies”. |
| 89 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | requires minimal revision | Delete the sentence and “publication-ready content”. |
| 90 | [bestof-pages.json](../../src/data/seo/bestof-pages.json) | High-converting AI marketing prompts | Delete “High-converting”. |

### Model comparisons without a test, date or version

| # | Where | Before | Change |
|---:|---|---|---|
| 91 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | tends to nail the format on the first try | Delete the sentence, the 3,000-word comparison and “avoids the cliches that plague a lot of AI-generated content”. |
| 92 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | ChatGPT might drop one or two | Delete the sentence and the example before it. |
| 93 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | specifically because they work with large, complex inputs | Delete the clause. Prompts were not assigned to tools by test results. |
| 94 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | the gap in quality is obvious | Delete the sentence. |
| 95 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | \| Task \| Best Tool \| | Delete the table and its heading, as in row 42. |
| 96 | [chatgpt-for-business.md](../../src/data/guides/chatgpt-for-business.md) | Plugins, browsing, uploads. | Delete the bullet. OpenAI retired plugins. |
| 97 | [tool-category-pages.json](../../src/data/seo/tool-category-pages.json) | integration with Google Ads, Analytics, and Search Console | Delete the sentence unless Google’s documentation confirms it. |

### Differences from the proposals

Each of these removes or corrects a claim you approved, in a second place or with a repair to the sentence around it.

- **50, 78:** the introductory guide repeated both claims earlier on. “It asks for the product name, a description and the market segment” now appears in both places, and “The difference is dramatic” is gone.
- **51:** the sentence before it praised the prompt's role instruction. It has none, so it now says the prompt “shows how context and constraints work together.”
- **63, 83:** small repairs, so the remaining sentences still say “A/B test” and read correctly.
- **65, 66:** the LinkedIn algorithm claim was also in the template itself (“for optimal algorithm performance”) and in the ChatGPT prompts post. Both are gone. The post now says “This prompt asks for a hook, short paragraphs for mobile reading and a closing question.”
- **67:** the whole sentence went. Without the clause it said only “This prompt structures your pitch.”
- **72:** the sentence before it went too. It promised pivot tables and Python scripts, and the page has neither.
- **77, 84, 86:** the same claims in the description went too. The email prompt now names its framework, PAS (Problem-Agitate-Solution).
- **88:** “when properly prompted” went, and “high-converting” from a similar question.
- **91, 93:** three more sentences in the same post repeated these claims.
- **97:** the page promised Google Ads copy and connected campaign data. Its three prompts are customer personas, keyword clustering and a social media calendar. The two sentences after it and one tip went. The meta description and one FAQ answer now name those three prompts.

The first tip changed in two prompts (`linkedin-post-generator` and `resume-achievement-rewriter`), and so did one template. Chrome package 1.2.2 included these changes.

## Rows 98 to 114

Applied December 30, 2026 PT after the owner asked to finish the remaining corrections. The table records the reviewed wording. These details explain how it appears on the site.

- **98.** The new title also appears in Chrome package 1.2.3, which supersedes 1.2.1 and 1.2.2. Store upload remains a separate owner action. The December 19 research snapshot retains the title at the time of collection.
- **100.** The description doubles as the introduction in both languages. The English page also dropped a repeated claim that the prompts assume an attached Workspace file. AI checked the Portuguese wording against the 18 prompts shown there. Those cover the same five categories as the 26 English prompts. No human language review was performed.
- **104 and 105.** The meta description also dropped “statistically rigorous”. At 2,500 visitors a day, the example’s stated 24,800 visitors take 9.92 days, or 10 whole days. Two full weeks take 14 days. This corrects the duration only.
- **111.** The unsupported comparison was deleted.

| # | Where | Before | Correction |
|---:|---|---|---|
| 98 | [landing-page-copy-generator.json](../../src/data/prompts/landing-page-copy-generator.json) and its heading in [best-chatgpt-prompts-2026.md](../../src/data/blog/best-chatgpt-prompts-2026.md) | Title: “High-Converting Landing Page Copy” | “Landing Page Copy Generator” |
| 99 | [chatgpt-vs-claude-prompting-differences.md](../../src/data/blog/chatgpt-vs-claude-prompting-differences.md) | Title: “…How Prompting Differs Between the Two Best AI Models” | “ChatGPT vs Claude: How Prompting Differs” |
| 100 | [Gemini prompts](../../src/data/seo/bestof-pages.json), English and Portuguese | “The prompts here are written for that stack: live web research, Workspace file context…”, with matching descriptions | None of the 26 Gemini templates asks for web research or a Workspace file. Deleted the sentence. Description: “Google Gemini prompts for business, education, writing, marketing and data analysis.” Portuguese: “Prompts para o Google Gemini em negócios, educação, escrita, marketing e análise de dados.” |
| 101 | [index.astro](../../src/pages/index.astro) | “…prompts that use Gemini's web access and Workspace tie-ins.” | “Research, analysis, and productivity prompts for Gemini.” |
| 102 | [Claude writing page](../../src/data/seo/tool-category-pages.json) | “cover blog posts, newsletters, sales copy, technical writing, and creative nonfiction” | “These Claude writing prompts cover press releases, sales copy, podcast notes, book chapter outlines, speeches and dialogue.” Meta description to match. |
| 103 | [Claude data analysis page](../../src/data/seo/tool-category-pages.json) | Meta description promises visualization and statistical modeling | “Curated Claude prompts for A/B tests, cohort analysis, survey results, and exit interviews. Ready to copy and paste.” |
| 104 | [ab-test-design-analyzer.json](../../src/data/prompts/ab-test-design-analyzer.json) | “rigorous A/B test design that would satisfy a statistician while remaining practical” | “This prompt walks you through A/B test design for product and marketing teams.” |
| 105 | [ab-test-design-analyzer.json](../../src/data/prompts/ab-test-design-analyzer.json) | Example says 24,800 visitors at 2,500 a day takes 20 days | “10 days minimum (rounded up to 14 days to complete 2 full weeks)”. |
| 106 | [linkedin-post-generator.json](../../src/data/prompts/linkedin-post-generator.json) | A 1,300-character limit “ensures your post displays fully” | “It asks for a post under 1,300 characters.” The requested length does not guarantee that a reader sees the full post. |
| 107 | [flashcard-generator.json](../../src/data/prompts/flashcard-generator.json) | “can be easily imported into Anki, Quizlet, or any other flashcard app” | “To import the cards into Anki or Quizlet, ask for a tab-separated version.” |
| 108 | [content-gap-analyzer.json](../../src/data/prompts/content-gap-analyzer.json) | “identifies exactly where your content strategy falls short” | “This prompt suggests topics and content formats your competitors likely cover and you may be missing.” |
| 109 | [dalle-infographic-designer.json](../../src/data/prompts/dalle-infographic-designer.json) | “one of the most shared content types on social media” | Deleted the sentence. |
| 110 | [book-cover-designer.json](../../src/data/prompts/book-cover-designer.json) | “most book discovery happens on small screens” | Deleted the clause. |
| 111 | [structured-interview-kit.json](../../src/data/prompts/structured-interview-kit.json) | “leave far less room for bias than unstructured conversations” | Deleted the sentence. |
| 112 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | “dates, platforms, post types, copy, hashtags, and engagement hooks, all ready to execute” | “It asks for a table with the platform, content type, hook, brief description, hashtags and posting time for each day.” |
| 113 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | “By specifying a direct-response copywriter role, the output naturally includes persuasion techniques…” | “It sets the role of an email copywriter, then asks for the PAS framework, one call to action and a P.S. line.” |
| 114 | [prompt-engineering-101.md](../../src/data/guides/prompt-engineering-101.md) | “producing copy that is ready to drop into a page builder” | Deleted the clause. The template leaves placeholders. |
