# Proposed Customer-Facing Copy — DRAFT — needs Roshawn's review

> **STATUS: DRAFT — needs Roshawn's review.**
> None of the customer-facing copy in this document has been applied to live-facing pages. Every title, meta description, heading, intro block, FAQ, comparison block, and social snippet below is a draft for Roshawn's review and approval. All numbers match verified repository data (`177` prompts, `8` tools, `8` categories, `$4.99 USD/month` Pro price in `src/pages/pro.astro`). No guarantees, discounts, trials, or unverified claims are introduced.

---

## 1. Brand Naming Standard (DRAFT — needs Roshawn's review)

- **Recommended primary brand name:** **AI Prompt Index**
- **Schema `alternateName` array:** `["AIPromptIndex", "AIPromptIndex.io"]`
- **Title suffix options (for Roshawn's decision):**
  - **Option A (zero title rewrites):** Keep `| AIPromptIndex` strictly in `<title>` tags (all 286 pages remain ≤60 chars) while changing visible copy, `og:site_name`, `Organization.name`, `WebSite.name`, and `/llms.txt` to **AI Prompt Index**.
  - **Option B (full alignment):** Change `<title>` suffix to `| AI Prompt Index` (+2 chars) and trim the 49 titles that would exceed 60 characters (`SEO_TITLE_MAX`).

---

## 2. `/about/` Page Rewrite (DRAFT — needs Roshawn's review)

**Current gap:** `/about/` mixes `AIPromptIndex.io`, `AIPromptIndex`, and `AI Prompt Index`, omits founder attribution (`Roshawn Franklin`), omits the Chrome extension, Prompt Checker, and original research datasets, and includes no affiliate/referral link disclosure.

### Proposed Title & Meta Description (DRAFT — needs Roshawn's review)
- **Title (Option A, 52 chars):** `About AI Prompt Index — Free Library | AIPromptIndex` *(or Option B, 55 chars: `About AI Prompt Index — Free AI Prompt Library & Tools`)*
- **Meta description (153 chars):** `AI Prompt Index is a free library of 177 fill-in-the-blank AI prompt templates and a desktop Chrome side panel maintained by Roshawn Franklin. No signup.`

### Proposed Body Copy (DRAFT — needs Roshawn's review)

```markdown
# About AI Prompt Index

AI Prompt Index (`aipromptindex.io`) is a free, open library of 177 fill-in-the-blank AI prompt templates for ChatGPT, Claude, Gemini, Midjourney, DALL-E, Stable Diffusion, Cursor, and GitHub Copilot. You can search, customize variables in the Prompt Builder, check your own drafts in the Prompt Checker, and copy prompts without creating an account.

For desktop Chrome users, the free [AI Prompt Index Chrome extension](/extension/) keeps the same 177 templates and three guided workflows (writing, meetings, and studying) in a side panel beside your AI chat. The extension runs offline and never reads your chat conversations. An optional [Pro plan](/pro/) ($4.99 USD/month) adds saved profiles, private prompts, custom multi-step workflows, version history, and cross-device sync.

*Note on naming:* AI Prompt Index (`aipromptindex.io`) is an independent project and is not affiliated with similarly named prompt directories.

## Who Maintains AI Prompt Index

AI Prompt Index is built and maintained by **Roshawn Franklin** as part of the **AI Heavy** ecosystem, alongside [AIToolIndex.io](https://aitoolindex.io) (AI tools directory), the [AI Heavy YouTube channel](https://youtube.com/@AIHeavyOfficial), and the Indexed newsletter.

## How Prompts Are Curated & Updated

Every template in our public catalog follows a consistent structure: named bracketed variables (`[AUDIENCE]`, `[TOPIC]`, etc.), clear constraints, usage tips, and example outputs so you can adapt a prompt to your own source material rather than relying on vague one-liners. When we update a prompt or guide, we record the actual edit date rather than refreshing dates on rebuilds.

We also publish reproducible, open datasets analyzing our own catalog:
- [Inside 177 AI prompt templates](/research/prompt-fields/) — field counts and naming patterns across 857 placeholders (CSV, JSON, and Colab notebook).
- [How often do prompts share a field?](/research/prompt-overlap/) — exact label matching across 15,576 template pairs, with Python code and a classroom teaching kit.

## Who AI Prompt Index Is (and Isn't) For

- **Good fit:** Writers, solo founders, marketers, developers, educators, and creators who want free, structured prompt templates and a privacy-respecting Chrome side panel without a paywall.
- **Not a good fit:** Enterprise teams requiring SSO, org-wide prompt governance, or LLM evaluation/observability pipelines, or users looking for an automatic chat-DOM injector that reads and modifies chatbot conversations.

## Editorial & Outbound Link Disclosure

Browsing, customizing, and copying all 177 public prompts is free. Outbound links to third-party AI tools (such as ChatGPT, Claude, Gemini, Midjourney, Cursor, and GitHub Copilot) include referral parameters and are marked `rel="sponsored"`. Clicking those links does not change your cost, and tool inclusion in our library is based on prompt usefulness.
```

---

## 3. Priority Page Titles & Meta Descriptions (DRAFT — needs Roshawn's review)

Targeted at high-impression, low-CTR pages and Position 4–20 strike-zone queries from GSC (Dec 1–28, 2026). All drafts stay within `≤ 60` chars (with `| AIPromptIndex`) and `≤ 155` chars for meta descriptions.

| Route | Current Title / Meta (Live) | Proposed Draft Title (DRAFT — needs Roshawn's review) | Proposed Draft Meta Description (DRAFT — needs Roshawn's review) | Target GSC Queries |
|---|---|---|---|---|
| `/tools/chatgpt/` | `53 Best Free ChatGPT Prompts (2026) \| AIPromptIndex` (51c) | `53 Free ChatGPT Prompts & Templates \| AIPromptIndex` (51c) | `Copy 53 free ChatGPT prompt templates for writing, email, coding, and business. Fill in bracketed variables in your browser — no signup required.` (145c) | `chatgpt free prompt`, `free chatgpt prompts`, `chatgpt prompts free` (pos 7–13) |
| `/guides/remove-ai-slop-from-writing/` | `AI Slop: 19 ChatGPT Writing Patterns to Fix \| AIPromptIndex` (59c) | `How to Remove AI Slop: 19 Patterns + Prompt \| AIPromptIndex` (59c) | `Fix 19 generic AI writing patterns with before-and-after examples and our free AI Slop Remover prompt for ChatGPT and Claude. Copy without signup.` (146c) | `remove ai slop prompt`, `ai slop remover prompt` (clicks dropped 29→10) |
| `/prompts/ai-slop-remover/` | `AI Slop Remover Prompt for ChatGPT \| AIPromptIndex` (50c) | `Free AI Slop Remover Prompt (ChatGPT & Claude) \| AIPromptIndex` *(62c — trim to:)* `AI Slop Remover Prompt (Free Copy) \| AIPromptIndex` (50c) | `Copy this free anti-AI-slop prompt to cut clichés, robotic phrasing, and filler from ChatGPT or Claude drafts. Customize audience & format in browser.` (148c) | `ai slop remover prompt` (clicks dropped 27→15; Perplexity retrieved uncited) |
| `/tools/stable-diffusion/` | `8 Best Free Stable Diffusion Prompts (2026) \| AIPromptIndex` (59c) | `Stable Diffusion Prompts & Negative Prompts \| AIPromptIndex` (59c) *(after consolidating `/best/stable-diffusion-prompts/`)* | `Copy free Stable Diffusion prompts with lighting, framing, and negative-prompt examples. Test one setting at a time with matched seeds — no signup.` (146c) | `stable diffusion prompts` (86i, pos 14.6), `stable diffusion prompt` (30i) |
| `/tools/gemini/` | `26 Best Free Gemini Prompts (2026) \| AIPromptIndex` (50c) | `26 Free Gemini Prompts for Work & Study \| AIPromptIndex` (55c) | `Copy 26 free Google Gemini prompts for Sheets, research, quizzes, and summaries. Fill in variables in your browser and verify answers against notes.` (148c) | `prompts for gemini` (21i, pos 13.7), `best gemini prompts` (46i) |
| `/tools/dall-e/` | `9 Best Free DALL-E Prompts (2026) \| AIPromptIndex` (49c) | `Free DALL-E Prompts: Art, Posters & Logos \| AIPromptIndex` (57c) | `Copy free DALL-E prompts for posters, storyboards, icons, and product shots with framing, color, and composition controls. Works in ChatGPT — free.` (147c) | `dall-e prompts` (46i, pos 19.2), `dall e prompt` (72i combined) |
| `/best/copilot-prompts/` *(or `/tools/github-copilot/` post-consolidation)* | `GitHub Copilot Prompts: Copy-Ready Templates \| AIPromptIndex` (60c) | `12 Free GitHub Copilot Prompts for Devs \| AIPromptIndex` (55c) | `Copy 12 free GitHub Copilot Chat and inline-comment prompts for unit tests, TypeScript interfaces, refactoring, and CI workflows in VS Code.` (140c) | `github copilot prompts` (43i), `github copilot prompt` (46i) |
| `/best/data-analysis-prompts/` *(fix factual count bug)* | `Eleven prompts for data analysis...` (currently has 12 prompts) | *(Keep title)* | `Twelve free prompts for data analysis: CSV reports, survey and A/B test analysis, cohort interpretation, dashboard planning, and spreadsheet formulas.` (150c) | Factual accuracy fix (`Eleven` → `Twelve`) |
| `/extension/` | `AI Prompt Index for Chrome \| AIPromptIndex` (42c) | `Free AI Prompt Side Panel for Chrome \| AIPromptIndex` (52c) | `Keep 177 free AI prompt templates and 3 guided workflows in a desktop Chrome side panel beside ChatGPT, Claude, or Gemini. Never reads your chats.` (146c) | Chrome extension buyer question (`Q6`) |
| `/pro/` | `AI Prompt Index Pro for Chrome \| AIPromptIndex` (46c) | `AI Prompt Index Pricing: Free vs. Pro \| AIPromptIndex` (53c) | `All 177 public AI prompts and the Chrome side panel are free. Upgrade to Pro ($4.99/mo) for saved profiles, private prompts, custom workflows & sync.` (149c) | Branded cost question (`B1`) |

---

## 4. Direct-Answer Opening Blocks & Honest Comparisons (DRAFT — needs Roshawn's review)

Designed so the first 2–3 sentences directly answer the user's question in self-contained, accurately quotable prose for AI Overviews, ChatGPT, Claude, and Perplexity.

### 4.1 `/prompts/ai-slop-remover/` — Direct-Answer Intro Block (DRAFT — needs Roshawn's review)
> **Heading (H2):** What does the AI Slop Remover prompt do?
>
> The AI Slop Remover prompt rewrites AI-generated drafts to eliminate predictable filler words (such as *delve*, *tapestry*, and *landscape*), formulaic contrasts ("not just X, it's Y"), uniform sentence rhythm, and vague marketing claims while preserving your original facts, names, and figures. Paste your draft into the free browser editor below, choose your audience and format, and copy the customized prompt into ChatGPT, Claude, or Gemini without creating an account.

### 4.2 `/prompt-checker/` — Direct-Answer Intro Block (DRAFT — needs Roshawn's review)
> **Heading (H2):** How can I check and improve an AI prompt for free without signing up?
>
> Paste your draft into the AI Prompt Checker to audit five structural signals locally in your browser: a clear task, source context, target audience, output format, and explicit limits—plus any unfilled `[PLACEHOLDER]` brackets. Because the checker uses deterministic rules on your device rather than calling an external server, it requires no account, costs $0, and never logs your draft text to analytics. If you want an AI model to rewrite your wording automatically rather than a transparent structural checklist, pair the checklist output with your preferred chat model.

### 4.3 `/extension/` — Post-Launch Static Hero & Privacy Block (DRAFT — needs Roshawn's review)
*(Replaces client-swapped "Coming soon to the Chrome Web Store" copy once Roshawn approves retiring `StoreAvailability.astro`.)*

> **Subhead:** Keep 177 free AI prompt templates and three guided workflows (writing, meetings, and studying) in a desktop Chrome side panel beside ChatGPT, Claude, or Gemini—free without an account.
>
> **Privacy answer block (H2: Does AI Prompt Index for Chrome read my AI chats?):**
> No. AI Prompt Index for Chrome never reads, scrapes, or injects into your chat conversations. When you open the side panel, it checks only the active tab's hostname locally to suggest a matching tool filter; you decide what to copy, paste, and send. Free favorites stay locally in your Chrome profile, and optional Pro ($4.99 USD/month) adds encrypted cross-device sync for your private prompts, profiles, and custom workflows.

### 4.4 Proposed New Comparison Page — `/compare/alternatives/` or `/guides/free-prompt-library-comparison/` (DRAFT — needs Roshawn's review; DO NOT create page without approval)
Target question (`Q7`): *"What are the best free alternatives to AIPRM and PromptBase for reusable prompt templates?"*

> **Opening direct answer (DRAFT — needs Roshawn's review):**
> If you want reusable AI prompt templates without paying per prompt (PromptBase) or installing a ChatGPT-only DOM extension (AIPRM), five free options stand out depending on your workflow: **AI Prompt Index** (177 curated fill-in-the-blank templates across 8 AI tools + offline Chrome side panel that never reads chats), **Awesome ChatGPT Prompts (`prompts.chat`)** (large open-source GitHub role-prompt list), **AI Prompt Genius** (open-source local vault for your own prompts), **PromptHero** (large visual-first community search for Midjourney/Stable Diffusion), and **native ChatGPT/Claude Projects** (best when you only need a few private team instructions inside one model).
>
> **Honest fit check — When AI Prompt Index is NOT the best choice:**
> - Choose **AIPRM** if you specifically want prompts injected directly into the ChatGPT web interface and rely on its large user-submitted SEO catalog.
> - Choose **PromptBase** if you want to buy or sell niche, single-purpose commercial prompts in a marketplace.
> - Choose **FlowGPT** or **PromptHero** if you prefer browsing thousands of uncurated community submissions with visual galleries.
> - Choose **AI Prompt Index** if you want a smaller, editor-curated set of 177 customizable templates with zero paywall/login wall and a lightweight multi-tool Chrome side panel that stays out of your chat DOM.

---

## 5. Real-Question FAQs (Grounded in GSC & Brand Radar — DRAFT — needs Roshawn's review)

*(Note: Per audit guidelines, FAQ structured data is only recommended where it mirrors visible page answers for clarity and AI extraction—not to promise Google FAQ rich results.)*

### For `/best/free-ai-prompts/` & `/` (DRAFT — needs Roshawn's review)
- **Q: Is AI Prompt Index free, or do I need an account to copy prompts?**
  - **A:** All 177 public prompt templates, the Prompt Builder, the Prompt Checker, and the desktop Chrome side panel library are free ($0) with no signup required. Optional Pro ($4.99 USD/month) is only needed if you want private prompts, saved reusable profiles, custom multi-step workflows, version history, or cross-device sync.
- **Q: Do these free prompts work on ChatGPT Free, Claude Free, and Gemini?**
  - **A:** Yes. Each template uses plain-text instructions and labeled `[BRACKET]` placeholders that you fill in before pasting, so the templates work on free tiers of ChatGPT, Claude, and Gemini without requiring plugins or paid subscriptions.
- **Q: How is AI Prompt Index different from prompt marketplaces or ChatGPT-only extensions?**
  - **A:** Unlike marketplaces that sell individual prompts (such as PromptBase) or extensions that modify the ChatGPT page DOM (such as AIPRM), AI Prompt Index publishes 177 editor-curated templates free to view and copy on the web and in a read-only Chrome side panel across multiple AI tools.

### For `/tools/claude/` & `/blog/chatgpt-vs-claude-prompting-differences/` (DRAFT — needs Roshawn's review)
- **Q: How should I structure a prompt differently for Claude vs. ChatGPT?**
  - **A:** With Claude, place long source documents or notes at the top of the prompt, wrap instructions, context, and source data in clear XML tags (such as `<context>` and `<source>`), state positive formatting rules, and include 1–2 short examples of the exact output shape you want. With ChatGPT, clear role + numbered deliverable constraints work reliably, and you can pair prompts with Custom Instructions or Projects.

---

## 6. Social & Community Post Snippets (DRAFT — needs Roshawn's review)

### Reddit / Hacker News / Dev Community Share for Research Study (DRAFT — needs Roshawn's review)
- **Title:** `We analyzed all 857 placeholder fields across 177 AI prompt templates (open CSV, JSON & Python notebook)`
- **Body summary:** `When we tried to build reusable variable autofill across our 177-template prompt library, we assumed templates shared common field names. Measuring all 15,576 template pairs showed the opposite: 491 of 602 field names appear in only one template, and only 4.1% of pairs (640 / 15,576) share even a single exact field label—for example, AUDIENCE appears 10 times, while TARGET_AUDIENCE, AUDIENCE_TYPE, and AUDIENCE_DESCRIPTION add 8 more. We published the full dated snapshot (CSV/JSON), comparison script, and interactive label-grouping exercise so anyone building prompt tools can test synonym-matching tradeoffs on real templates: https://aipromptindex.io/research/prompt-overlap/`
