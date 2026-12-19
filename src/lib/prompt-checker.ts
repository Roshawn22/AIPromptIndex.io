// English text cues only. The user decides which suggestions fit the task.
export const checks = [
  {
    label: 'Task',
    hint: 'What should the model do?',
    example: 'Summarize the decision and list the next steps.',
    pattern: /\b(?:task(?=:\s*\S)|write|draft|rewrite|summari[sz]e|create|build|extract|compare|plan|debug|translate|explain|review|generate|design|analy[sz]e|rank|list|describe|find|classify|outline|convert|edit|make|return|give|suggest|identify|produce|help|calculate|evaluate|develop|improve|recommend|turn)\b/i,
  },
  {
    label: 'Context',
    hint: 'Which facts or source material should it use?',
    example: 'Use the meeting notes below.',
    pattern: /\b(?:(?:source|context|input|notes|background|data|brief)(?=:\s*\S)|using|based on|given|provided|attached|below|following|(?:from|summari[sz]e) (?:the|these|this|my))\b/i,
  },
  {
    label: 'Audience',
    hint: 'Who will read or use the result?',
    example: 'Write for the project leads.',
    pattern: /\b(?:(?:audience|readers?)(?=:\s*\S)|(?:for|to) (?:the |a |an |our |my )?(?:[a-z-]+ ){0,3}(?:students?|teams?|leaders?|leads?|customers?|clients?|users?|readers?|beginners?|executives?|founders?|managers?|developers?|engineers?|children|parents?|teachers?|stakeholders?|designers?|investors?|staff))\b/i,
  },
  {
    label: 'Output format',
    hint: 'What should the answer look like?',
    example: 'Use a table with a task, owner and due date.',
    pattern: /\b(?:format(?=:\s*\S)|table|bullets?|bullet points?|list|json|markdown|csv|paragraphs?|outline|memo|email|checklist|script|letter|report|slides?|headings?|sections?|code block|function|sentences?|steps?)\b/i,
  },
  {
    label: 'Limits',
    hint: 'What should it avoid or double-check?',
    example: 'Keep it under 120 words. Flag missing dates.',
    pattern: /\b(?:limits?(?=:\s*\S)|avoid|exclude|without|never|only|must|do not|don['’]t|at (?:least|most)|exactly|limit|no more than|verify|cite|flag|\d+\s*(?:words?|characters?|items?|bullets?|sentences?|lines?|paragraphs?|minutes?))\b/i,
  },
] as const;

export function checkPrompt(text: string) {
  const input = text.replace(/\s+/g, ' ').trim();
  return checks.map(({ pattern }) => input.match(pattern)?.[0] ?? '');
}

export function unfinishedFields(text: string) {
  return [...new Set(text.match(/\{\{[^{}\n]{1,80}\}\}|\[[A-Z][A-Z0-9 _-]{1,60}\]/g) ?? [])];
}

export function assemblePrompt(draft: string, details: string[]) {
  const additions = checks.flatMap(({ label }, i) => {
    const value = details[i]?.trim();
    return value ? [`${label}: ${value}`] : [];
  });
  return [draft.trim(), additions.join('\n')].filter(Boolean).join('\n\n');
}
