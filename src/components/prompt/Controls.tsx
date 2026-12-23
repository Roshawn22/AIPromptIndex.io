import { useEffect, useRef, useState, type ReactNode } from 'react';
import Icon from '../ui/Icon';
import { TOOL_DISPLAY_NAMES as tools, CATEGORY_DISPLAY_NAMES as cats } from '../../lib/constants';
import { copyTextToClipboard } from '../../lib/clipboard';
import { trackPromptCopy } from '../../lib/analytics';
import type { Template } from '../../lib/library';

export function Select({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <span className="select">
      <select name={name} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([key, option]) => (
          <option key={key} value={key}>
            {option}
          </option>
        ))}
      </select>
      <Icon name="down" />
    </span>
  );
}
export function Search({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="search">
      <Icon name="search" />
      <input
        type="search"
        data-library-search
        autoComplete="off"
        aria-label="Search prompts"
        placeholder="Search prompts..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <kbd>/</kbd>
    </label>
  );
}
export const Tag = ({ category }: { category: string }) => (
  <span className={'tag ' + category}>{cats[category]}</span>
);
export function Info({ p, other }: { p: Template; other?: Template }) {
  return (
    <div className="bits sm">
      {(['tool', 'category', 'difficulty'] as const).map((k) => (
        <span key={k} className={other && other[k] !== p[k] ? 'difference' : ''}>
          {k === 'tool' ? (
            tools[p.tool]
          ) : k === 'category' ? (
            <Tag category={p.category} />
          ) : (
            p.difficulty
          )}
        </span>
      ))}
    </div>
  );
}
type CopyProps = {
  p: Pick<Template, 'slug' | 'tool' | 'category' | 'title' | 'promptText'>;
  text?: string;
  small?: boolean;
  onFailure?: () => void;
  onSuccess?: () => void;
};
export function Copy({ p, text = p.promptText, small, onFailure, onSuccess }: CopyProps) {
  const [status, setStatus] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => {
    setStatus('');
    return () => clearTimeout(timer.current);
  }, [text]);
  async function copy() {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      trackPromptCopy(p.slug, p.tool, p.category);
      onSuccess?.();
    } else onFailure?.();
    setStatus(ok ? 'Copied!' : 'Select text');
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(''), 2000);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={(small ? 'copy-action' : 'btn') + (status === 'Copied!' ? ' copied' : '')}
      aria-label={status || 'Copy Prompt · ' + p.title}
      aria-live="polite"
    >
      <Icon name={status === 'Copied!' ? 'check' : 'copy'} />
      {status || (small ? 'Copy' : 'Copy Prompt')}
    </button>
  );
}
export function PromptBox({
  p,
  text = p.promptText,
  title = 'Prompt',
  onSuccess,
  children,
}: {
  p: Template;
  text?: string;
  title?: string;
  onSuccess?: () => void;
  children: ReactNode;
}) {
  const pre = useRef<HTMLPreElement>(null);
  return (
    <section className="prompt-box">
      <div className="between">
        <span className="inline sm">
          <Icon name="terminal" />
          {title}
        </span>
        <Copy
          p={p}
          text={text}
          onSuccess={onSuccess}
          onFailure={() => {
            if (pre.current) window.getSelection()?.selectAllChildren(pre.current);
          }}
        />
      </div>
      <pre className="code" ref={pre}>
        {children}
      </pre>
    </section>
  );
}
export const Highlight = ({ text }: { text: string }) => (
  <>{text.split(/(\[[A-Z_0-9 ]+\])/g).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))}</>
);
export const More = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className="inline sm link" href={href}>
    {children}
    <Icon name="arrow" />
  </a>
);
