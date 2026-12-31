# AI Prompt Index — Business Profile & Money Prompts

> **Phase 1 record.** Site observations here describe production before draft PR #60. See [Phase 2](07-phase-2.md) and [Phase 6](12-phase-6.md) for what the branch changes.

*Updated: December 30, 2026 (PT)*

---

## 1. Business Profile

### What It Offers
- **Core product:** A free, static web library (`https://aipromptindex.io`) of **177 curated, fill-in-the-blank AI prompt templates** organized across **8 AI tools** (ChatGPT: 53, Claude: 48, Gemini: 26, Cursor: 12, GitHub Copilot: 12, DALL-E: 9, Midjourney: 9, Stable Diffusion: 8) and **8 categories** (Writing: 38, Coding: 30, Image Generation: 26, Business: 26, Education: 23, Marketing: 16, Data Analysis: 12, Creative: 6).
- **Interactive web utilities (free, no signup required):**
  - **Prompt Builder** (`/prompt-builder/`): Fill bracketed variables (`[AUDIENCE]`, `[TOPIC]`, etc.) in-browser and copy ready-to-paste prompts.
  - **AI Prompt Checker** (`/prompt-checker/`): Client-side prompt linter that checks drafts for five core instructions (task, context, audience, format, limits) and flags unfilled placeholders without storing user text.
  - **Prompt Comparison** (`/compare/`): Side-by-side comparison of templates or private drafts.
  - **Guest browser bookmarks & history:** Local `Saved` and `Recent` library lists without an account; optional Clerk sign-in for cloud favorites.
- **Chrome Side Panel Extension** (`/extension/`, live on Chrome Web Store `fllepjkecegcojnodiinfckancijblmp`):
  - **Free tier:** Offline search across 177 bundled prompts + 3 guided multi-step workflows (meetings, writing, studying) right beside ChatGPT, Claude, or Gemini. Never reads chat conversations.
  - **Pro tier (`/pro/`): `$4.99 USD/month`** — saved reusable profiles, private prompts, custom multi-step workflows (up to 12 steps), cross-device sync (up to 100 workspace items), and version history (up to 20 versions per item).
- **Original research & open machine-readable assets:**
  - *Inside 177 AI prompt templates* (`/research/prompt-fields/`, Dec 19, 2026) — 857 fields / 602 unique field names with CSV, JSON, PNG chart, and Colab notebook.
  - *How often do prompts share a field?* (`/research/prompt-overlap/`, Dec 22, 2026) — 15,576-pair exact-match study with Python script, classroom worksheet/instructor key PDFs, and BibTeX/RIS citations.
  - Public `/catalog.json`, `/llms.txt`, `/llms-full.txt`, `/openapi.json`, WebMCP card, and RFC 9727 API catalog.
- **Ecosystem & ownership:** Maintained by **Roshawn Franklin** alongside **AIToolIndex.io** (AI tools directory), the **Roshawn Builds Tech YouTube channel** (`@RoshawnBuildsTech`), the **Indexed** newsletter (`indexednewsletter.com`), and the **Roshawn Builds Tech** Skool community (renamed in PR #59, merged December 30, 2026).
- **Localization:** English primary (`en`); Brazilian Portuguese (`/pt-BR/`, 8 approved indexable pages) live; German (`/de/`) pilot exists in repo as unapproved/disabled.

### Who It Is For (and Who It Is Not For)
- **Best fit:** Knowledge workers, solo founders/small businesses, marketers, writers, developers (Cursor/Copilot), educators/students, and image creators who want **free, structured, fill-in-the-blank templates without a paywall or account wall** and a privacy-respecting Chrome side panel beside ChatGPT, Claude, or Gemini.
- **Not a good fit for:**
  - Teams needing enterprise governance, SSO/SCIM, org-wide prompt permissions, or prompt evaluation/observability pipelines (better served by Langfuse, PromptLayer, or native ChatGPT Team/Claude Enterprise Projects).
  - Buyers wanting a paid marketplace of thousands of hyper-niche user-submitted prompts (PromptBase) or automatic DOM injection directly inside ChatGPT's composer (AIPRM).
  - Users looking for a one-click LLM prompt rewriter powered by a hosted AI model (Prompt Checker intentionally runs deterministic local rules in-browser rather than calling a server LLM).

### Competitive Landscape
1. **Direct entity-confusion competitor:** **The Prompt Index** (`thepromptindex.com` / `promptindex.io`) — nearly identical name, also offers a free prompt library, Chrome extension, prompt optimizer, AI humanizer, and `SKILL.md` library. Already triggers 45 GSC impressions/28d (`"the prompt index"`) and causes web/AI brand conflation.
2. **Large prompt directories & marketplaces:** PromptBase (`promptbase.com`), FlowGPT (`flowgpt.com`), PromptHero (`prompthero.com`), Snack Prompt (`snackprompt.com`), Awesome ChatGPT Prompts (`github.com/f/prompts.chat`), Pretty Prompt (`pretty-prompt.com`), Promptaholics, PromptCreek.
3. **Browser extension competitors:** AIPRM (`aiprm.com`), Promptly (`promptly.fyi`), AI Prompt Genius (open-source extension), Prompt Architects, Right-Click Prompts.
4. **Prompt guides & checkers:** Anthropic/OpenAI official prompt libraries & cookbooks, Learn Prompting (`learnprompting.org`), Prompting Guide (`promptingguide.ai`), Wharton Generative AI Labs (`upenn.edu`), Coursiv Prompt Optimizer, PromptPal (`promptpal.app`), Cloudless (`cloudless.so`).

### Where Real Reviews & Third-Party Listings Exist Today
- **Confirmed live third-party profiles (verified Dec 30, 2026):**
  - Chrome Web Store (`chromewebstore.google.com/detail/ai-prompt-index/fllepjkecegcojnodiinfckancijblmp`) — live listing; **no ratings** as of December 30, 2026 (recently launched Dec 2026).
  - GitHub (`github.com/Roshawn22/AIPromptIndex.io`) — public repository.
  - AIToolIndex.io (`aitoolindex.io`) — sister-site footer link.
  - SmartBizTools (`smartbiztools.io/ai-tools/ai-prompt-index/`).
- **Verified gaps (no confirmed listings or customer reviews found via web search):** AlternativeTo, SaaSHub, G2, Capterra, Trustpilot, Product Hunt, There's An AI For That (TAAFT), Futurepedia, Toolify.ai, Reddit discussions dedicated to AI Prompt Index.

### Recorded Assumptions (Minor Unknowns Not Blocking Audit)
- Assumed current target audience remains global English-first (USA = 40% of GSC impressions; India, Brazil, UK, Canada, Germany next), with `pt-BR` continuing as the sole active localized pilot until reviewed.
- Assumed `$4.99 USD/month` in `src/pages/pro.astro` is the current canonical Pro price (no prices invented or altered).
- Assumed `177` prompts in `src/data/prompts/` is the complete active catalog (all 177 verified in repo).
- Assumed no physical local business address is promoted for local SEO (commercial newsletter address in `REVIEW.md` is a PMB for email compliance only, not a customer-facing retail location).

---

## 2. Buyer Questions ("Money Prompts")

The 12 questions below are written the way real users ask AI assistants and refined using actual GSC queries (Dec 1–28, 2026), Ahrefs Rank Tracker SERP/AI Overview signals, and existing Brand Radar questions. Branded and non-branded questions are separated per audit requirements.

### A. Non-Branded Buyer Questions (10)

| ID | Category | Buyer Question (Natural AI Prompt) | Grounding Data (GSC / Ahrefs / Brand Radar) | Mapped Page(s) on Site | Mapping Status |
|---|---|---|---|---|---|
| **Q1** | "Best" / Discovery | Where can I find free, high-quality AI prompt templates for work without signing up? | GSC: `free ai prompts` (99i, pos 24.3), `ai prompt library` (58i, pos 63.1), `ai prompt templates` (39i, pos 58.2), `best ai prompts free` (4c/17i, pos 16.8). Brand Radar tracked Q. | `/best/free-ai-prompts/`, `/best/prompt-templates/`, `/` | **Mapped — weak rank / cannibalized** (`/` vs. `/best/free-ai-prompts/` vs. `/best/best-ai-prompts/`) |
| **Q2** | Task-Specific ("Best ChatGPT") | What are the best free ChatGPT prompts for writing, emails, and business planning? | GSC: `chatgpt free prompt` (3c/55i, pos 11.2), `free chatgpt prompt` (57i, pos 12.6), `chatgpt prompts free` (47i, pos 9.1), `chatgpt prompts for business` (36i, pos 40.5). | `/tools/chatgpt/`, `/best/chatgpt-prompts/`, `/best/chatgpt-business-prompts/` | **Mapped — cannibalized** (53-prompt duplicate between `/tools/chatgpt/` & `/best/chatgpt-prompts/`) |
| **Q3** | Problem / Writing | What's the best prompt to remove generic AI phrasing ("AI slop") from my writing? | GSC: `/prompts/ai-slop-remover/` (15c/393i, pos 8.0; prev 27c/pos 4.9), `/guides/remove-ai-slop-from-writing/` (10c/581i, pos 10.9; prev 29c/pos 7.2). Brand Radar: Perplexity retrieved once, 0 citations. | `/prompts/ai-slop-remover/`, `/guides/remove-ai-slop-from-writing/`, `/prompts/ai-slop-detector/` | **Mapped — strong fit, losing rank & uncited** |
| **Q4** | How-To / Claude | How do I write a good prompt for Claude compared to ChatGPT? | GSC: `/tools/claude/` (157i, pos 25.7), `/blog/chatgpt-vs-claude-prompting-differences/` (has 1 external backlink). Starting audit candidate. | `/blog/chatgpt-vs-claude-prompting-differences/`, `/tools/claude/`, `/guides/prompt-engineering-101/` | **Mapped — needs 2026 Claude-specific refresh** (XML tags, Projects, long-context placement) |
| **Q5** | Free Tool / Problem | What free tool can check and improve an AI prompt without creating an account? | Brand Radar tracked Q (vol 10 on ChatGPT, 0 brand citations). Web search surfaces Coursiv, PromptsEra, Hypello. | `/prompt-checker/` | **Mapped — under-linked** (only 11 internal in-links; missing from Header/Footer) |
| **Q6** | Chrome Extension / Comparison | What is the best Chrome extension for managing an AI prompt library across ChatGPT, Claude, and Gemini without reading my chats? | Core product differentiator (privacy-first side panel, multi-tool). Competitors cited in web search: Promptly, AI Prompt Genius, Right-Click Prompts, AIPRM. | `/extension/`, `/pro/` | **Mapped — broken no-JS HTML** (says "Coming soon" without JS; missing from `/llms.txt`) |
| **Q7** | Alternatives / Cost | What are the best free alternatives to AIPRM and PromptBase for reusable prompt templates? | High-intent commercial/alternative query. Competitors in `competitor-domains.json`: `aiprm.com`, `promptbase.com`, `flowgpt.com`. | *(None — no dedicated comparison/alternatives page)* | **CONTENT GAP** (needs an honest comparison page with Roshawn's approval) |
| **Q8** | Image Generation | Where can I find Stable Diffusion and DALL-E prompts with lighting, framing, and negative prompt examples? | GSC: `stable diffusion prompts` (86i, pos 14.6), `dall-e prompts` (46i, pos 19.2), `midjourney prompts` (59i, pos 61.1). Ahrefs top page: `/tools/stable-diffusion/` (pos 19). Brand Radar tracked Q. | `/tools/stable-diffusion/`, `/best/stable-diffusion-prompts/`, `/tools/dall-e/`, `/best/image-generation-prompts/` | **Mapped — 3-way cannibalized** across `/tools/*`, `/best/*`, `/prompts/{tool}/image-generation/` |
| **Q9** | Coding / Developer | Where can I find reusable AI prompts for writing unit tests, refactoring, and code reviews in Cursor and GitHub Copilot? | GSC: `github copilot prompt(s)` (89i combined, pos 20–24), `/best/copilot-prompts/` (224i, 0c, pos 18.7), `/tools/cursor/` (74i). Brand Radar tracked Q. | `/best/copilot-prompts/`, `/tools/cursor/`, `/prompts/cursor-test-writer/`, `/categories/coding/` | **Mapped — 3-way cannibalized** (`cursor` & `github-copilot` triplicates) |
| **Q10** | Gemini / Productivity | What are the best prompts for Google Gemini for spreadsheets, research, and study quizzes? | GSC: `/tools/gemini/` (368i, 4c, pos 17.0), `/best/gemini-prompts/` (214i, 3c, pos 21.6), `prompts for gemini` (21i, pos 13.7), `best gemini prompts` (46i). | `/tools/gemini/`, `/best/gemini-prompts/`, `/prompts/interactive-quiz-creator/` | **Mapped — 2-way cannibalized** (`/tools/gemini/` vs. `/best/gemini-prompts/`) |

### B. Branded Buyer Questions (2)

| ID | Category | Buyer Question (Natural AI Prompt) | Grounding Data / Risk | Mapped Page(s) on Site | Mapping Status |
|---|---|---|---|---|---|
| **B1** | Branded / Cost | Is AI Prompt Index free, and what does the Pro plan include? | Starting audit candidate. Must clarify Free ($0, 177 templates, 3 workflows, offline, no account) vs. Pro ($4.99/mo sync, private prompts, profiles, version history). | `/pro/`, `/extension/`, `/` | **Mapped — weakened by "Coming soon" no-JS text on `/pro/` & `/extension/`** |
| **B2** | Branded / Trust & Disambiguation | What is AI Prompt Index (aipromptindex.io), how is it different from The Prompt Index, and does its Chrome extension read my chats? | GSC shows 45i for `"the prompt index"`; web search conflates `aipromptindex.io` with `thepromptindex.com`. Privacy is a top buyer objection for Chrome prompt extensions. | `/about/`, `/extension/`, `/privacy/` | **Partial gap** (`/about/` omits extension, founder, and clear differentiation; brand name is split) |

*Local questions:* **Not applicable** (global web library and Chrome extension; no local storefront).
