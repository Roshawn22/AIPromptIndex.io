import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../../lib/analytics';
import { useCopyOffer } from './useCopyOffer';
import { Copy, Highlight } from './Controls';
import '../../styles/quick-start.css';

const tasks = [
  {
    title: 'Edit a draft',
    slug: 'home-edit-draft',
    category: 'writing',
    fields: [['DRAFT', 'Your draft', 'Paste a paragraph to edit']],
    promptText:
      'Edit the draft below for clarity. Keep my voice, names and figures intact. Show the revision first, then list any claims I should verify.\n\n[DRAFT]',
  },
  {
    title: 'Plan a meeting',
    slug: 'home-plan-meeting',
    category: 'business',
    fields: [
      ['TEAM', 'Team', 'Product team'],
      ['QUESTION', 'Decision', 'Which feature should we ship first?'],
    ],
    promptText:
      'Build a 25-minute agenda for [TEAM] to decide [QUESTION]. Give each step a time limit and end with a decision, an owner and a follow-up date. Leave unassigned details open.',
  },
  {
    title: 'Study notes',
    slug: 'home-study-notes',
    category: 'education',
    fields: [['NOTES', 'Your notes', 'Paste the notes you want to study']],
    promptText:
      'Quiz me using only the notes below. Ask one question at a time and wait for my answer. After each response, quote the line that supports your feedback.\n\n[NOTES]',
  },
];

export default function QuickStart() {
  const [index, select] = useState(0);
  const { copied, offer } = useCopyOffer();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const preview = useRef<HTMLParagraphElement>(null);
  const first = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const draft = first.current?.value;
    if (draft) setAnswers((current) => ({ DRAFT: draft, ...current }));
  }, []);
  const task = tasks[index];
  const text = task.promptText.replace(/\[([A-Z]+)\]/g, (slot, name) => answers[name]?.trim() || slot);
  const customized = task.fields.some(([name]) => answers[name]?.trim());
  return (
    <section className="quick-start" aria-label="Quick start">
      <div className="tasks sm" role="group" aria-label="Choose a task">
        {tasks.map(({ title }, i) => (
          <button type="button" key={title} aria-pressed={index === i} onClick={() => select(i)}>
            {title}
          </button>
        ))}
      </div>
      <div className="starter-fields">
        {task.fields.map(([name, label, placeholder]) => {
          const props = {
            value: answers[name] ?? '',
            placeholder,
            autoComplete: 'off',
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
              const value = e.currentTarget.value;
              setAnswers((current) => ({ ...current, [name]: value }));
            },
          };
          return (
            <label className="sm" key={name}>
              {label}
              {task.fields.length === 1 ? (
                <textarea ref={index === 0 ? first : undefined} rows={2} {...props} />
              ) : (
                <input {...props} />
              )}
            </label>
          );
        })}
      </div>
      <p ref={preview} className="starter-preview" tabIndex={0} aria-label="Prompt preview">
        <Highlight text={text} />
      </p>
      <div className="actions-row sm">
        <Copy
          key={task.slug}
          p={{ ...task, tool: 'chatgpt' }}
          text={text}
          onFailure={() => {
            if (preview.current) window.getSelection()?.selectAllChildren(preview.current);
          }}
          onSuccess={() => {
            trackEvent(customized ? 'starter_customized_copy' : 'starter_template_copy');
            copied(task.slug);
          }}
        />
        {customized && (
          <button
            type="button"
            className="link"
            onClick={() =>
              setAnswers((current) => {
                const next = { ...current };
                for (const [name] of task.fields) delete next[name];
                return next;
              })
            }
          >
            Clear fields
          </button>
        )}
        <a className="link" href="/prompt-checker/">
          Check a prompt
        </a>
        <a className="link" href="/compare/#drafts">
          Compare drafts
        </a>
      </div>
      {offer(task.slug)}
    </section>
  );
}
