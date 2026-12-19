import { useRef, useState } from 'react';
import { checks, assemblePrompt, checkPrompt, unfinishedFields } from '../../lib/prompt-checker';
import { copyTextToClipboard } from '../../lib/clipboard';
import { trackPromptCopy } from '../../lib/analytics';

const examples = [
  ['Meeting', 'Summarize these notes. We agreed to move the pilot to May. Sam will send the budget on Friday.'],
  ['Writing', 'Write an email about the new opening hours for our customers.'],
  ['Code', 'Review the following function for a junior developer.\n\nfunction average(xs) { return xs.reduce((a, b) => a + b, 0) / xs.length; }'],
];

export default function PromptChecker() {
  const [draft, setDraft] = useState('');
  const [details, setDetails] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null);
  const preview = useRef<HTMLTextAreaElement>(null);
  const revision = useRef(0);
  const output = assemblePrompt(draft, details);
  const signals = checkPrompt(output);
  const count = signals.filter(Boolean).length;
  const fields = unfinishedFields(output);
  const ready = !!draft.trim();

  function change() {
    revision.current++;
    setNotice('');
  }

  function start(value: string) {
    change();
    setDraft(value);
    setDetails([]);
    editor.current?.focus();
  }

  async function copy() {
    const current = revision.current;
    const ok = await copyTextToClipboard(output);
    if (ok) trackPromptCopy('prompt-checker');
    if (current !== revision.current) return;
    setNotice(ok ? 'Copied to clipboard' : 'Text selected. Use your device’s copy command.');
    if (!ok) preview.current?.select();
  }

  return (
    <div className="checker" data-sentry-block="">
      <div className="checker-work">
        <div className="check-row">
          <label htmlFor="draft" className="heading">Your prompt</label>
          <button className="link sm" disabled={!draft && !details.some(Boolean)} onClick={() => start('')}>Clear all</button>
        </div>
        <textarea id="draft" ref={editor} autoComplete="off" spellCheck={false} value={draft}
          onChange={e => { change(); setDraft(e.target.value); }}
          placeholder="Paste a prompt here or try an example below…" rows={7} />
        {!draft && !details.some(Boolean) ? (
          <div className="check-row examples">
            <span className="sm muted">Try an example</span>
            {examples.map(([name, value]) => <button key={name} className="btn secondary" onClick={() => start(value)}>{name}</button>)}
          </div>
        ) : <p className="sm muted">{draft.trim() ? draft.trim().split(/\s+/).length : 0} words in your draft</p>}

        <div className="check-row">
          <label htmlFor="result" className="heading">Revised prompt</label>
          <button className="btn" disabled={!ready} onClick={copy}>Copy prompt</button>
        </div>
        <textarea id="result" ref={preview} readOnly rows={8} value={output}
          placeholder="Your draft and any details you add will appear here." />
        <span role="status" className="sm">{notice}</span>
        {fields.length > 0 && <p className="check-warning sm">Check these possible placeholders before pasting elsewhere: {fields.slice(0, 5).join(', ')}{fields.length > 5 && '…'}</p>}
      </div>
      <section className="check-panel" aria-labelledby="check-heading">
        <div className="check-row">
          <h2 className="heading" id="check-heading">Prompt checklist</h2>
          <strong aria-live="polite">{count} of {checks.length}</strong>
        </div>
        <div className="check-meter" aria-hidden="true">
          {signals.map((signal, i) => <span key={i} className={signal ? 'found' : ''} />)}
        </div>
        <p className="sm muted">English wording clues only. Add the details that matter for your task.</p>
        {checks.map(({ label, example, hint }, i) => (
          <div key={label} className="check-item">
            <div className="check-row">
              <label className="title" htmlFor={`detail-${i}`}>{label}</label>
              <span className={signals[i] ? 'sm signal' : 'sm muted'}>
                {details[i]?.trim() ? 'Added' : signals[i] ? '✓ Detected' : 'Optional'}
              </span>
            </div>
            <p id={`hint-${i}`} className="sm">{hint}</p>
            <input id={`detail-${i}`} aria-describedby={`hint-${i}`} placeholder={example} autoComplete="off" spellCheck={false}
              value={details[i] ?? ''} onChange={e => {
                change();
                const next = [...details];
                next[i] = e.target.value;
                setDetails(next);
              }} />
          </div>
        ))}
      </section>
    </div>
  );
}
