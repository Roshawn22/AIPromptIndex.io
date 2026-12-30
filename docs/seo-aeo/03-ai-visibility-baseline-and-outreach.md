# AI Prompt Index — AI Visibility Baseline, Gaps & Outreach Targets

*Updated: December 30, 2026 (PT)*

---

## 1. Transparency & Baseline Methodology Status

Per the audit rules, **no paid AI APIs were called and no credits were spent** during this audit. This report clearly separates three distinct data sources:

1. **Already-Paid AI Visibility Data (Ahrefs Brand Radar, pulled Dec 29, 2026 at 07:06 AM PT):** Real AI assistant citation/mention tracking already running under the existing Ahrefs Standard subscription (`brand-radar.json`), covering **5 custom non-branded prompts** across **ChatGPT, Perplexity, and Gemini** (monthly frequency; Claude, Copilot, Google AI Overviews, and Google AI Mode are currently toggled `off` in Brand Radar).
2. **Rough Web-Search Indications (Ordinary Web Search, Dec 30, 2026 — NOT AI Answers):** Free Google-grounded web searches run solely to inspect which third-party lists, Reddit threads, directories, and competitors surface for buyer queries and branded searches. **These are explicitly labeled as web-search proxies and are NOT presented as ChatGPT/Claude/Perplexity answers.**
3. **Approved manual baseline, 0 of 108 runs completed.** No connected tool provides the three consumer chat sessions with verifiable free access. The available API alternatives are outside the approved budget. The [run sheet](ai-visibility-template.csv) contains every question and repetition. Blank results mean unknown. Use a private copy for answers, label search use unknown when the interface gives no evidence, and capture all citations. Count the exact product separately from The Prompt Index. Report completed denominators separately by engine and intent (30 non-branded and 6 branded per engine when complete). A retrieval without a citation does not count.

---

## 2. Existing Paid AI Visibility Baseline (Ahrefs Brand Radar — Dec 29, 2026)

### 2.1 Non-Branded Prompts Measured in Brand Radar

| Date (PT) | Engine | Tracked Question (Non-Branded) | Brand Mentioned | Brand URL Cited | Brand URL Retrieved (Uncited) | Share of Voice | Search vs. Memory |
|---|---|---|---|---|---|---|---|
| 2026-12-29 | ChatGPT | What free tools can check and improve an AI prompt without signing up? | No (0) | No (0) | No | 0% | Web search (cited URLs returned) |
| 2026-12-29 | ChatGPT | Where can I find a free library of AI prompts with editable templates? | No (0) | No (0) | No | 0% | Web search |
| 2026-12-29 | ChatGPT | Where can I find reusable AI prompts for writing unit tests and reviewing code? | No (0) | No (0) | No | 0% | Web search |
| 2026-12-29 | ChatGPT | Which sites have image generation prompts with examples of aspect ratios and lighting? | No (0) | No (0) | No | 0% | Web search |
| 2026-12-29 | ChatGPT | Where can I find a prompt to remove generic AI phrasing from my writing? | No (0) | No (0) | No | 0% | Web search |
| 2026-12-29 | Perplexity | *(Same 5 questions above)* | No (0/5) | No (0/5) | **Yes (1):** `aipromptindex.io/prompts/ai-slop-remover/` (`responses: 1`, `cited_responses: 0`) | 0% | Web search |
| 2026-12-29 | Gemini | *(Same 5 questions above)* | No (0/5) | No (0/5) | No | 0% | Web search |
| — | Claude / Copilot / Google AI Overviews | *(Tracked frequency currently `off` in Brand Radar)* | Unknown | Unknown | Unknown | Unknown | Not tracked |

**Key takeaway from Brand Radar:**
- Across 15 engine×question pairs (5 questions × 3 engines), AI Prompt Index has **0% mention rate** and **0% citation rate** — and tracked legacy competitors (`PromptBase`, `FlowGPT`, `AIPRM`, `PromptHero`) also scored near 0% on these 5 specific task questions (`1` total market mention on Gemini) because AI engines overwhelmingly cited **GitHub repos, specialist guides, Reddit threads, and dedicated single-purpose prompt tools** (e.g., `github.com/f/prompts.chat`, `promptpal.app`, `coursiv.io`, `cloudless.so`, `openart.ai`, `fal.ai`, `reddit.com/r/PromptEngineering`).
- **Highest-leverage signal:** Perplexity **already retrieved** `aipromptindex.io/prompts/ai-slop-remover/` as a candidate source, but chose to cite `promptpal.app`, `hermes-ide.com`, `academy.techpresso.co`, and `promptoptimizer.tools` instead. Tightening the answer-first structure and quotable anti-slop checklist on `/prompts/ai-slop-remover/` and `/guides/remove-ai-slop-from-writing/` is the single fastest path to a first real citation.

### 2.2 Branded Questions & Inaccurate Brand Description Check

*Note: Branded questions (`B1`, `B2`) are not currently configured in Brand Radar. The rows below are **ordinary web-search proxy checks (NOT AI answers)** conducted December 30, 2026 PT:*

| Check Type | Query | Brand Found? | Accuracy / Disambiguation Finding |
|---|---|---|---|
| **Web search proxy** (NOT an AI answer) | `"AI Prompt Index" OR "AIPromptIndex" OR "aipromptindex.io"` | Yes (`aipromptindex.io`, Chrome Web Store, GitHub, YouTube) | Description accurately reflects free library, Chrome side panel, Prompt Engineering 101, and Free/Pro tiers. |
| **Web search proxy** (NOT an AI answer) | `"AI Prompt Index" chrome web store OR reddit OR producthunt OR alternativeto` | Mixed / **Conflated** | **Inaccuracy / Entity Confusion Risk:** Results conflate **AI Prompt Index** (`aipromptindex.io`) with **The Prompt Index** (`thepromptindex.com` / `promptindex.io`), which also has a Chrome extension, prompt optimizer, AI humanizer, and `SKILL.md` library. No independent reviews found on Product Hunt, AlternativeTo, G2, or Reddit for AI Prompt Index. |
| **Web search proxy** (NOT an AI answer) | Non-branded money prompt proxies (work templates, free ChatGPT library, Chrome side panel, prompt checker, anti-slop prompt, AIPRM/PromptBase alternatives) | **No (0/6)** | Competitors surfaced: PromptCreek, Promptaholics, AgentDock, Pretty Prompt, Wharton Generative AI Labs (`upenn.edu`), FlowGPT, Snack Prompt, `prompts.chat`, PromptHero, Promptly (`promptly.fyi`), AI Prompt Genius, Right-Click Prompts, AIPRM, Coursiv, PromptsEra, Hypello, Cloudless, Reddit (`r/ChatGPT`, `r/ChatGPTPromptGenius`, `r/PromptEngineering`). |

---

## 3. Questions to investigate first

These priorities use commercial relevance, site coverage and the limited external sample. Mention and citation rates for all twelve questions remain unknown.

| Priority | Money Prompt ID | Question | Related evidence | Possible explanation | Candidate action |
|---:|---|---|---|---|---|
| **1** | **Q3** | Best prompt to remove generic AI phrasing ("AI slop") from writing | One uncited retrieval; GSC clicks dropped 27→15 & 29→10 | Page starts with editor UI rather than a tight, directly quotable anti-slop ruleset + comparison; zero third-party links to the guide or prompt | On-site AEO rewrite (`04-proposed-copy-drafts.md`) + third-party listicle/Reddit/newsletter mentions |
| **2** | **Q1** | Free high-quality AI prompt templates for work without signing up | No citations in the related Brand Radar sample | DR 0.8; absent from sampled free-library roundups; `/`, `/best/free-ai-prompts/`, and `/best/best-ai-prompts/` compete with each other | Directory listings + listicle outreach + consolidate homepage/collection intent |
| **3** | **Q6** | Best Chrome extension for AI prompt library across ChatGPT, Claude & Gemini (privacy-first) | Unknown; **no-JS HTML says "Coming soon"** | Pre-launch `StoreAvailability` hides live Chrome Web Store link from crawlers; zero extension roundups or AlternativeTo/SaaSHub listings; `0.1153` desktop CLS | Retire pre-launch banner + list on AlternativeTo/SaaSHub/Product Hunt + pitch extension comparison articles |
| **4** | **Q5** | Free tool to check and improve an AI prompt without signing up | No citations in related sample | `/prompt-checker/` has only 11 internal in-links (absent from Header/Footer) and 1 external link; competitors (`coursiv.io`, `promptsera.com`) rank with richer checklist copy | Add `/prompt-checker/` to site nav/footer + expand answer-ready explanation + pitch prompt-tool roundups |
| **5** | **Q7** | Free alternatives to AIPRM, PromptBase, and FlowGPT | Unknown (**no dedicated page**) | No on-site comparison page exists; not listed on AlternativeTo or SaaSHub as an alternative to AIPRM/PromptBase | Create honest comparison page (with approval) + submit to AlternativeTo & SaaSHub |
| **6** | **Q2** | Best free ChatGPT prompts for writing, emails, and business | Unknown; GSC pos 9–17 on free ChatGPT terms | Same prompt set on `/tools/chatgpt/` and `/best/chatgpt-prompts/`; low CTR (`1.85%` on 703 imp) | Consolidate duplicate tool/best-of pair + tighten title/meta + answer-first examples |
| **7** | **Q9** | Reusable AI prompts for unit tests & code reviews (Cursor/Copilot) | No citations in related sample | Same prompt set across `/tools/cursor/`, `/best/cursor-ai-prompts/`, `/prompts/cursor/coding/` (and same for Copilot); ChatGPT/Gemini cite GitHub repos (`prompts.chat`, `dev-prompts`, `vibe-coding-prompts`) and `r/ChatGPTCoding` | Consolidate triplicates + strengthen GitHub repo README/developer examples + dev community outreach |
| **8** | **Q8** | Image generation prompts with aspect ratios, lighting & negative prompts | No citations in related sample; GSC pos 14–19 (`stable diffusion`, `dall-e`) | Same prompt set across `/tools/*`, `/best/*`, `/prompts/{tool}/image-generation/`; AI engines cite visual guides (`openart.ai`, `fal.ai`, `getimg.ai`, `getpromptlibrary.com`) | Consolidate triplicates + add visual/lighting parameter examples |
| **9** | **B2** | What is AI Prompt Index vs. The Prompt Index & privacy check | Entity conflated in web search | Split brand naming (`AI Prompt Index` vs. `AIPromptIndex`), thin `/about/`, wrong `sameAs` (`aitoolindex.io`) | Standardize brand name + enrich `/about/` + fix `Organization` schema `sameAs` & `founder` |
| **10** | **Q4 / Q10** | Claude prompting guide & Gemini productivity prompts | Unknown; GSC pos 17–25 | Anthropic official docs + specialist 2026 Claude guides dominate; Gemini split across `/tools/gemini/` & `/best/gemini-prompts/` | Refresh Claude vs. ChatGPT guide for 2026 Claude practices + consolidate Gemini duplicate |

---

## 4. Prioritized Outreach-Target List (From Cited Pages & Web Proxies)

Pages that already mention competitors without mentioning AI Prompt Index are ranked first. **No outreach messages or submissions have been sent.** Any draft pitch below is a non-cold, verifiable-value note (or directory listing brief) signed strictly as **"AI Prompt Index Team"** (never containing Roshawn's personal name).

| Priority | Target Source / URL | Source Type | Where Observed | Mentions Competitors? | Legitimate Action |
|---:|---|---|---|---|---|
| **1** | **AlternativeTo** (`alternativeto.net`) — AIPRM, PromptBase, FlowGPT alternative pages | Directory / Comparison | Web proxy + existing submission pack | Yes (AIPRM, PromptBase, FlowGPT, AI Prompt Genius) | Submit accurate product profile for **AI Prompt Index** as a free, no-signup library + privacy-first Chrome side panel alternative (human submission required). |
| **2** | **SaaSHub** (`saashub.com`) — PromptBase / AIPRM alternatives | Directory / Comparison | Existing submission pack | Yes (PromptBase, AIPRM, FlowGPT) | Submit verified free/Pro listing (`$0` core, `$4.99/mo` Pro sync) with transparent feature matrix. |
| **3** | **Awesome ChatGPT Prompts** (`github.com/f/prompts.chat`) & curated awesome-prompt GitHub lists (`nprasann/ai-engineering-prompt-templates`, `iamsajansaran/dev-prompts`) | GitHub / Open-Source List | **Brand Radar (ChatGPT cited #1, Perplexity cited)** | Yes (open-source prompt tools) | Contribute genuinely useful, verified prompts or link the open CC/reproducible prompt-field dataset (`github.com/Roshawn22/AIPromptIndex.io`) only where repo contribution guidelines explicitly invite community resources. |
| **4** | **PromptPal blog** (`promptpal.app/blog/best-ai-prompt-generators` & `promptpal.app/blog/prompts-to-humanize-ai-text`) | List Article | **Brand Radar (Gemini cited + Perplexity retrieved)** | Yes (multiple prompt tools) | Editorial pitch offering a verifiable demo of the no-signup in-browser **AI Prompt Checker** and reproducible 177-template field study as supporting data. |
| **5** | **Promptessor** (`promptessor.com/blog/best-ai-coding-prompts-for-software-development-debugging-testing-and-code-review-in-2026`) | List Article | **Brand Radar (Gemini cited)** | Yes (coding prompt tools) | Editorial note sharing reproducible regression-test prompt (`cursor-test-writer`) and open JSON catalog for next article refresh. |
| **6** | **Promptly / Medium / Prompt-Architects Chrome Extension roundups** (`prompt-architects.com`, `promptizy.ai`, `preprompt.org`, `medium.com`) | Comparison / List Article | Web proxy (Chrome extension query) | Yes (AIPRM, Promptly, AI Prompt Genius, Right-Click Prompts) | Offer authors a verifiable Chrome Web Store demo (`fllepjkecegcojnodiinfckancijblmp`) highlighting offline side-panel operation that does not read chat DOM/conversations. |
| **7** | **Fomo.ai & Louis Bouchard** (`fomo.ai/resources/content/avoid-overused-words-in-ai-content/`, `louisbouchard.ai/ai-editing/`) | Guide / List Article | **Brand Radar (Gemini cited)** | Yes (AI editing tools/prompts) | Share the 19 AI Slop writing patterns guide and free browser-based `ai-slop-remover` / `ai-slop-detector` templates for reader resource links. |
| **8** | **OpenArt / Fal.ai / GetImg / GetPromptLibrary** (`openart.ai/blog/midjourney-prompts-for-lighting/`, `fal.ai/learn/tools/ai-lighting-prompts`, `getpromptlibrary.com/image-prompts/`) | Guide / Directory | **Brand Radar (ChatGPT, Perplexity & Gemini cited)** | Yes (image prompt libraries) | Lower direct-inclusion likelihood on direct-competitor blogs; study their visual side-by-side parameter format (seed/lighting/aspect ratio) to upgrade our own `/tools/stable-diffusion/` and `/best/image-generation-prompts/` pages. |
| **9** | **Reddit communities** (`r/PromptEngineering`, `r/ChatGPTCoding`, `r/ChatGPT`, `r/ClaudeAI`, `r/SideProject`) | Reddit Thread | **Brand Radar (Gemini cited 2 threads!) + Web proxy** | Yes (PromptCreek, FlowGPT, `prompts.chat`, The Prompt Index) | Share genuinely helpful, non-promotional original data posts (e.g., the 177-template / 15,576-pair field-naming study with Python notebook + CSV, or the 19 AI slop patterns) following each subreddit's self-promotion rules. Never use fake accounts or astroturfing. |
| **10** | **Data & AI Newsletters / Tool Directories** (Data Is Plural, FlowingData, TAAFT, Futurepedia, Toolify.ai, Product Hunt) | Directory / Newsletter | Existing repo referral targets (`scripts/seo/referrals.mjs`) | Yes (AI tools & open datasets) | Submit the public dated CSV/JSON prompt-fields dataset to open-data roundups (Data Is Plural) and submit the live Chrome extension + free library to TAAFT, Futurepedia, Toolify, and Product Hunt. |
| **11** | **YouTube Creators (Prompt Engineering & Chrome Extension Reviews)** | YouTube Video | Web proxy (Claude prompting & AI tools) | Yes (AIPRM, Claude guides, PromptBase) | Publish a short walkthrough on the existing AI Heavy YouTube channel (`@AIHeavyOfficial`) comparing side-panel workflows + privacy, and offer creator reviewers a transparent demo link (no paid/hidden sponsorships). |
| **12** | **Chrome Web Store Reviews (Own Listing)** | Review Site / Extension Store | Live listing (`fllepjkecegcojnodiinfckancijblmp`) | N/A (owned listing) | Once approved by Roshawn, add a neutral, non-incentivized feedback/review invitation to **all** recent extension users (never gated by satisfaction and never incentivized). |

### Draft Non-Cold Editorial/Listing Note Templates (DRAFT — needs Roshawn's review; never sent)

*Per audit rules: no cold emails created; no personal name included; signed strictly as `AI Prompt Index Team`.*

#### Template A — Directory / Alternative Listing Submission Brief (AlternativeTo, SaaSHub, TAAFT, Futurepedia)
- **Product Name:** AI Prompt Index
- **Website:** `https://aipromptindex.io/`
- **Chrome Extension:** `https://chromewebstore.google.com/detail/ai-prompt-index/fllepjkecegcojnodiinfckancijblmp`
- **Pricing:** Free (`$0`, no account required for all 177 public templates, Prompt Builder, Prompt Checker, and desktop Chrome side panel). Optional Pro plan (`$4.99 USD/month`) for private prompts, reusable profiles, custom multi-step workflows, version history, and cross-device sync.
- **Short factual summary:** AI Prompt Index is a free library of 177 fill-in-the-blank AI prompt templates for ChatGPT, Claude, Gemini, Midjourney, DALL-E, Stable Diffusion, Cursor, and GitHub Copilot, paired with a privacy-first Chrome side panel that works offline and never reads your AI chat conversations.
- **Alternative to:** AIPRM, PromptBase, FlowGPT, PromptHero.

#### Template B — Verifiable Demo / Research Citation Note (For Authors Updating Existing Roundups or Data Newsletters)
> **DRAFT — needs Roshawn's review**
>
> Subject: Reproducible dataset / verifiable free tool for your [topic] guide
>
> Hi [Author/Editor Name],
>
> We saw your [article title] cited as a reference for [specific topic, e.g., checking AI prompts without signing up / multi-tool Chrome prompt side panels / prompt template structure]. If you update the piece, two verifiable resources may be useful to your readers:
>
> - **Interactive demo (no account required):** [exact URL, e.g., `https://aipromptindex.io/prompt-checker/` or `https://aipromptindex.io/extension/#demo`] — runs locally in the browser and does not read chat conversations.
> - **Open dataset & code:** `https://aipromptindex.io/research/prompt-fields/` (CSV/JSON snapshot of 857 fields across 177 templates + reproducible Colab notebook).
>
> Happy to share a quick walkthrough or clarify any technical details if helpful.
>
> — AI Prompt Index Team

---

## 5. Unrun Full 3×3 AI Visibility Baseline Plan & Cost Estimate

To establish a repeatable directional baseline across all 12 money prompts (`Q1–Q10`, `B1–B2`):
- **Scope:** `12 questions × 3 runs each × 3 engines (ChatGPT, Claude, Perplexity) = 108 runs` (plus optional Gemini & Copilot expansion).
- **Option A — Zero-Cost Manual Baseline (using existing free/already-paid web chats):**
  - Run each of the 12 questions 3 times in fresh temporary/incognito sessions (with web search enabled where supported) in ChatGPT, Claude, and Perplexity.
  - No API spend. Total time depends on session access, response length and free-plan rate limits.
- **Option B — Automated API baseline deferred.** The following early planning estimates are unverified. Check model availability, token usage, search fees and provider rates before requesting a budget.
  - OpenAI Responses API with web search (`gpt-4o-mini` / `gpt-5-mini` + web_search tool): ~$0.01–$0.03 per search-enabled call → ~$0.36–$1.08 for 36 runs.
  - Anthropic Messages API with web search (`claude-haiku` / `claude-sonnet` + web search tool): ~$0.015–$0.03 per search-enabled call → ~$0.54–$1.08 for 36 runs.
  - Perplexity Sonar API (`sonar`): ~$0.005–$0.01 per call → ~$0.18–$0.36 for 36 runs.
  - **Estimated total per full 108-run weekly snapshot:** **~$1.10 – $2.55/week** (~$4.50 – $10.20/month).
- **Option C — Expand existing Ahrefs Brand Radar (already paid):**
  - Check within the Ahrefs Standard UI whether switching `claude`, `copilot`, and `google_ai_overviews` from `off` to `monthly` (and expanding from 5 prompts to include branded prompts `B1`/`B2`) is included in the existing Brand Radar add-on allowance at `$0` incremental cost before spending on separate APIs.
- **Required capture fields per run:** `date_pt`, `engine`, `run_number (1-3)`, `question_id`, `question_type (branded|non-branded)`, `question_text`, `brand_mentioned (yes|no)`, `brand_url_cited (yes|no)`, `cited_brand_urls`, `competitors_named`, `all_cited_urls`, `search_or_memory (web_search|memory|unknown)`, `brand_description_accurate (yes|no|n/a)`, `notes`.
