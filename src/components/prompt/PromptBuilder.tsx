import { useEffect, useState, useRef } from 'react';
import { CATEGORY_DISPLAY_NAMES as categories, TOOL_DISPLAY_NAMES as tools } from '../../lib/constants';
import type { Template } from '../../lib/library';
import { Select, Search } from './Controls';
import Icon from '../ui/Icon';
import PromptEditor from './PromptEditor';

export default function PromptBuilder({
  prompts,
  urls,
}: {
  prompts: Template[];
  urls: Record<string, string>;
}) {
  const [tool, setTool] = useState(''),
    [category, setCategory] = useState(''),
    [q, setQuery] = useState('');
  const [slug, setSlug] = useState('');
  const picker = useRef<HTMLDetailsElement>(null);
  const p = prompts.find((t) => t.slug === slug);
  useEffect(() => {
    setSlug(new URL(location.href).searchParams.get('prompt') || '');
  }, []);
  const choices = prompts.filter(
    (t) =>
      (!category || category === t.category) &&
      (!tool || tool === t.tool) &&
      t.title.toLowerCase().includes(q.trim().toLowerCase()),
  );
  function choose(value: string) {
    setSlug(value);
    const url = new URL(location.href);
    url.searchParams.set('prompt', value);
    history.replaceState(history.state, '', url);
    if (picker.current) {
      picker.current.open = false;
      picker.current.querySelector('summary')?.focus({ preventScroll: true });
      picker.current.scrollIntoView({ block: 'nearest' });
    }
  }
  return (
    <div className="studio">
      <details className="picker" open={!p} ref={picker}>
        <summary className="between">
          <span className="inline">
            <Icon name="folder" />
            <span data-selected>{p?.title || 'Choose a Template'}</span>
          </span>
          <span className="inline sm link">
            <span data-switch>{p && 'Change template'}</span>
            <Icon name="down" />
          </span>
        </summary>
        <section className="stack chooser">
          <div className="toolbar">
            <Search value={q} onChange={setQuery} />
          </div>
          <div className="filter-grid">
            <Select
              name="tool"
              label="Tool"
              value={tool}
              options={{ '': 'All Tools', ...tools }}
              onChange={setTool}
            />
            <Select
              name="category"
              label="Category"
              value={category}
              options={{ '': 'All Categories', ...categories }}
              onChange={setCategory}
            />
          </div>
          <div className="templates">
            {choices.length ? (
              choices.map((t) => (
                <button key={t.slug} aria-pressed={t === p} onClick={() => choose(t.slug)}>
                  {t.title}
                  <span className="sm">
                    {tools[t.tool]} · {categories[t.category]}
                  </span>
                </button>
              ))
            ) : (
              <p role="status">No prompts match your filters</p>
            )}
          </div>
        </section>
      </details>
      <div className="editor">
        {p ? (
          <PromptEditor key={p.slug} p={p} builder toolUrl={urls[p.tool]} />
        ) : (
          <div className="blank stack">
            <h2 className="heading">Select a prompt above to get started</h2>
            <p>Choose a template, customize the variables, and copy your personalized prompt</p>
            <div>
              <a className="inline sm link" href="/extension/" data-extension-placement="prompt-builder">
                <Icon name="panel" />
                AI Prompt Index for Chrome
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
