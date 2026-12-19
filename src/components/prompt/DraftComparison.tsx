import { useRef, useState } from 'react';
import { checkPrompt, checks, unfinishedFields } from '../../lib/prompt-checker';
import { changedPassage } from '../../lib/prompt-diff';
import { copyTextToClipboard } from '../../lib/clipboard';
import { trackPromptCopy } from '../../lib/analytics';

const sample = [
  'Summarize the meeting. We moved the launch to May. Rae will check the budget.',
  'Summarize the meeting for the project leads. Use a table with decisions, owners and dates. Flag missing dates. We moved the launch to May. Rae will check the budget.',
];
const labels = ['Original', 'Revision'];

export default function DraftComparison() {
  const [drafts, setDrafts] = useState(['', '']);
  const [notice, setNotice] = useState('');
  const revision = useRef(0);
  const editors = useRef<(HTMLTextAreaElement | null)[]>([]);
  const ready = drafts.every((draft) => draft.trim());
  const [before, after] = drafts.map(checkPrompt);
  const diff = ready ? changedPassage(drafts[0], drafts[1]) : null;
  const changes = checks.flatMap(({ label }, i) => {
    if (Boolean(before[i]) === Boolean(after[i])) return [];
    return [label + (after[i] ? ' added' : ' no longer detected')];
  });

  function update(values: string[]) {
    revision.current++;
    setNotice('');
    setDrafts(values);
  }

  async function copy(i: number) {
    const request = ++revision.current;
    const ok = await copyTextToClipboard(drafts[i]);
    if (ok) trackPromptCopy(i === 0 ? 'compare-original' : 'compare-revision');
    if (request !== revision.current) return;
    if (!ok) editors.current[i]?.select();
    setNotice(ok ? labels[i] + ' copied' : 'Text selected. Use your device’s copy command.');
  }

  return (
    <div className="draft-compare" data-sentry-block="">
      <div className="draft-actions sm">
        <p>Edit both prompts here. Your drafts stay in this tab until you copy them or leave the page.</p>
        {drafts.some(Boolean) ? (
          <button className="link" onClick={() => update(['', ''])}>
            Clear both
          </button>
        ) : (
          <button className="link" onClick={() => update(sample)}>
            Try an example
          </button>
        )}
      </div>
      <div className="draft-pair">
        {drafts.map((draft, i) => {
          const fields = unfinishedFields(draft);
          const count = draft.trim() ? draft.trim().split(/\s+/).length : 0;
          return (
            <div key={i}>
              <div className="draft-actions">
                <label className="heading" htmlFor={'draft-' + i}>
                  {labels[i]}
                </label>
                <span className="muted sm">
                  {count} {count === 1 ? 'word' : 'words'}
                </span>
              </div>
              <textarea
                id={'draft-' + i}
                ref={(node) => {
                  editors.current[i] = node;
                }}
                rows={7}
                spellCheck={false}
                autoComplete="off"
                value={draft}
                placeholder={
                  i ? 'Paste your revision or start with the original…' : 'Paste your original prompt…'
                }
                onChange={(e) => update(drafts.map((value, index) => (index === i ? e.target.value : value)))}
              />
              <div className="draft-actions sm">
                <button className="btn" disabled={!draft.trim()} onClick={() => copy(i)}>
                  Copy {labels[i].toLowerCase()}
                </button>
                {i === 1 && !draft && drafts[0].trim() && (
                  <button
                    className="link"
                    onClick={() => {
                      update([drafts[0], drafts[0]]);
                      editors.current[1]?.focus();
                    }}
                  >
                    Start with original
                  </button>
                )}
              </div>
              {fields.length > 0 && (
                <p className="sm">
                  Check placeholders · {fields.slice(0, 4).join(', ')}
                  {fields.length > 4 ? '…' : ''}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="sm link" role="status">
        {notice}
      </p>
      {diff && (
        <section className="draft-diff">
          <h2 className="heading">What changed?</h2>
          {!diff.removed && !diff.added ? (
            <p>The drafts are identical.</p>
          ) : (
            <>
              <p className="sm">
                Passages span the first through last change. Shared text between edits is included.
              </p>
              <div className="draft-pair">
                <div>
                  <h3 className="title">Original passage</h3>
                  <pre>{diff.removed || 'No text removed'}</pre>
                </div>
                <div>
                  <h3 className="title">Revised passage</h3>
                  <pre>{diff.added || 'No text added'}</pre>
                </div>
              </div>
              <p>
                <strong>English wording cues</strong> · {changes.join(' · ') || 'Same cues detected'}
              </p>
              <p className="sm muted">
                These cues can miss details. Try both prompts on the same input and check the answers against
                your source.
              </p>
            </>
          )}
        </section>
      )}
      <p>
        Need help revising?{' '}
        <a className="link" target="_blank" rel="noopener" href="/prompt-checker/">
          Open the Prompt Checker
        </a>{' '}
        in a new tab to work on a copy.
      </p>
    </div>
  );
}
