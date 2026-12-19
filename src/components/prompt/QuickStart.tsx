import { useState } from 'react';
import { Copy, Highlight } from './Controls';
import '../../styles/quick-start.css';

const tasks = [
  {
    title: 'Edit a draft',
    slug: 'home-edit-draft',
    category: 'writing',
    promptText:
      'Edit the draft below for clarity. Keep my voice, names and figures intact. Show the revision first, then list any claims I should verify.\n\n[DRAFT]',
  },
  {
    title: 'Plan a meeting',
    slug: 'home-plan-meeting',
    category: 'business',
    promptText:
      'Build a 25-minute agenda for [TEAM] to decide [QUESTION]. Give each step a time limit and end with a decision, an owner and a follow-up date. Leave unassigned details open.',
  },
  {
    title: 'Study notes',
    slug: 'home-study-notes',
    category: 'education',
    promptText:
      'Quiz me using only the notes below. Ask one question at a time and wait for my answer. After each response, quote the line that supports your feedback.\n\n[NOTES]',
  },
];

export default function QuickStart() {
  const [index, select] = useState(0);
  const task = tasks[index];
  return (
    <section className="quick-start" aria-label="Quick start">
      <div className="tasks sm" role="group" aria-label="Choose a task">
        {tasks.map(({ title }, i) => (
          <button type="button" key={title} aria-pressed={index === i} onClick={() => select(i)}>
            {title}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <Highlight text={task.promptText} />
      </p>
      <div className="actions-row sm">
        <Copy key={task.slug} p={{ ...task, tool: 'chatgpt' }} />
        <a className="link" href="/prompt-checker/">
          Check a prompt
        </a>
        <a className="link" href="/compare/#drafts">
          Compare drafts
        </a>
      </div>
    </section>
  );
}
