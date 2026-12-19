// Follow-ups run in the user's existing chat. The panel never reads chat content.
export const workflows = {
  'blog-post-outline-generator': {
    title: 'Write a blog post',
    steps: ['Outline', 'Draft', 'Review'],
    prompts: [
      'Use the outline above to write a [WORD_COUNT]-word post about [TOPIC] for [AUDIENCE]. Lead with a concrete problem this reader faces. Include a worked example and a useful next step. Mark claims needing a source instead of inventing evidence.',
      'Review the draft above for [AUDIENCE]. Check whether it answers the main question about [TOPIC], stays near [WORD_COUNT] words, and backs up its claims. Quote weak passages, explain each problem, and suggest specific edits. Flag any claim I should verify before publishing.',
    ],
    check: 'Check that the opening names a real reader problem and each section adds something new.',
  },
  'meeting-notes-summarizer': {
    title: 'Turn meeting notes into a follow-up',
    steps: ['Summarize', 'Verify', 'Email'],
    prompts: [
      'Compare the summary with the original meeting notes above. For each decision, owner and due date, quote the supporting note. Mark missing details as unconfirmed and flag any contradictions. Return a corrected action list.',
      'Use the verified action list above to draft a short follow-up email to [PARTICIPANTS]. Separate confirmed decisions, assigned work, and open questions. Ask for confirmation of missing owners or dates. Do not invent commitments.',
    ],
    check: 'Compare each owner and deadline with the original notes before sending.',
  },
  'flashcard-generator': {
    title: 'Study for a quiz',
    steps: ['Cards', 'Quiz', 'Review'],
    prompts: [
      'Quiz me on [TOPIC] using only the flashcards above. Ask one question at a time, wait for my answer, then explain any gap using the source material. Track the concepts I miss. Stop after five questions or when you run out of cards.',
      'Based on my answers above, identify the concepts I missed and give one new practice question for each. If I answered everything correctly, give me a harder application question. Keep the answers separate so I can try first.',
    ],
    check: 'Try answering from memory before you look at the explanation.',
  },
};
