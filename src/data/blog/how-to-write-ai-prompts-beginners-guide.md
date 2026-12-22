---
title: "How to Write AI Prompts for Beginners"
description: "Write a prompt for a real task, test the answer against your notes and turn the instructions into a reusable template."
metaTitle: "How to Write AI Prompts With Examples"
metaDescription: "Follow a beginner’s first AI prompt from rough notes to a usable email. Copy the template, spot an invented detail and fix the answer."
author: "Roshawn Franklin"
pubDate: 2026-04-02
updatedDate: 2026-12-22
category: "tutorials"
tags: ["prompt-engineering", "beginners", "tutorial", "ai-tips"]
draft: false
---

Start with what you want the reader to do. Give the AI the facts it can use, describe the result you need and tell it how to handle missing information. Then check the answer against the facts.

Try the exercise below in a chat tool you already use. The notes are fictional, so you can paste them without sharing private information.

## Write your first prompt

“Write a meeting follow-up” leaves the model to guess who attended, what changed and which tasks people accepted.

Suppose these are your notes from a neighborhood book sale.

> The sale moves to the library courtyard. Doors open at 10 a.m. Mina will bring the cash box. We still need someone to collect the signs. Saturday was suggested but the date is unconfirmed.

Here’s a complete prompt you can copy.

> Write a short email to the book sale volunteers. Use only the notes below. Lead with the venue change, name the confirmed assignment and ask for someone to collect the signs. Keep the email under 80 words. Mark any unconfirmed date as undecided.
>
> Notes — The sale moves to the library courtyard. Doors open at 10 a.m. Mina will bring the cash box. We still need someone to collect the signs. Saturday was suggested but the date is unconfirmed.

One possible answer reads like this.

> **Subject — New book sale location and a request for help**
>
> Hi everyone,
>
> We’ve moved the book sale to the library courtyard. Doors open at 10 a.m. The date is still undecided.
>
> Mina will bring the cash box. Can someone volunteer to collect the signs? Please reply if you can help.

## Check the answer before you use it

Look at each statement a reader could act on. Where did it come from?

| Check | What to look for |
| --- | --- |
| Place and time | The library courtyard and 10 a.m. both appear in the notes. |
| Responsibility | Mina agreed to bring the cash box. Collecting signs is still open. |
| Uncertainty | “See you Saturday” would turn a suggestion into a promise. |

If the draft says “See you Saturday,” try this follow-up.

> Saturday was only a suggestion. Remove any confirmed date from the subject and body. Keep the venue, opening time and request for volunteers unchanged.

Compare the two versions in [My drafts](/compare/#drafts). Check whether the correction also removed something useful, such as the opening time.

## The anatomy of a useful prompt

You can reuse the same five questions for a report, a study guide or a presentation.

1. **Task.** What do you want to produce? “Write a follow-up email” gives the answer a purpose.
2. **Context.** Which material can the model use? Paste the relevant passage after your instructions.
3. **Audience.** Who will read it? Volunteers need assignments. A venue manager might need an estimate of attendance.
4. **Format.** What will you do with the answer? An email needs a subject. A task tracker needs rows and columns.
5. **Limits.** Which mistakes would matter? Mark uncertain dates, preserve quotes or flag missing evidence.

These questions are a starting point. A request to alphabetize five names may need only the task and the names. If you want a second pass, the [Prompt Checker](/prompt-checker/) looks for wording associated with these five details. It cannot verify your facts.

## Make a template for the next meeting

Put brackets around the pieces that change. Keep the instructions you want to repeat.

> Write a [FORMAT] for [AUDIENCE] using only [NOTES]. Lead with [MAIN CHANGE]. Separate confirmed tasks from open requests. Mark unconfirmed dates as undecided. Stay under [WORD LIMIT] words.

To turn the volunteer email into a briefing for the organizer, change the format to a two-column checklist and the audience to the event lead. Keep the original notes. Now you can see how the same facts support a different decision.

The [Prompt Builder](/prompt-builder/?prompt=meeting-notes-summarizer) lets you enter meeting details in separate fields. For other kinds of recurring work, browse [fill-in prompt templates](/best/prompt-templates/).

## Five common mistakes beginners make

- **Starting with a topic alone.** “Email marketing” could mean a strategy, a subject line or a critique. Name the deliverable.
- **Relying on a role alone.** “Act as an editor” still leaves the editor guessing what to protect. Specify whether they may change quotes, figures or tone.
- **Asking for several decisions at once.** Get the outline approved before asking for a full draft.
- **Leaving out an example.** If the answer needs to fit a spreadsheet, provide one sample row with the column names.
- **Accepting a fluent answer too quickly.** Check names, dates, totals and quotations before sharing it.

## Practice with another task

Choose one short source you can check yourself.

- **Writing.** Use the [Blog Post Outline Generator](/prompts/blog-post-outline-generator/) to plan a short article. Remove any section that repeats a point.
- **Studying.** Give the [Gemini quiz template](/prompts/interactive-quiz-creator/) a paragraph. Try answering the questions before looking at the key.
- **Research.** Ask the [research paper summarizer](/prompts/research-paper-summarizer/) to identify one limitation. Find the supporting passage in the paper.
- **Marketing.** Use the [marketing collection](/categories/marketing/) to check whether an ad and a landing page promise the same offer.

If you’re choosing between tools, try the same short prompt in two of them. Record which answer needed fewer factual corrections and how much editing each took. Save the version you can reuse.
