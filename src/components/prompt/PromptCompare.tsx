import { useEffect, useState } from 'react';
import type { Template } from '../../lib/library';
import { Select, Highlight, PromptBox, Info, More } from './Controls';
import DraftComparison from './DraftComparison';
import '../../styles/draft-comparison.css';

const sides = ['left', 'right'] as const;
const labels = { left: 'Left Prompt', right: 'Right Prompt' };
export default function PromptCompare({ prompts }: { prompts: Template[] }) {
  const [slugs, setSlugs] = useState({ left: '', right: '' });
  const [active, setActive] = useState<'left' | 'right'>('left');
  const [editing, setEditing] = useState(false);
  const options = {
    '': 'Select a prompt',
    ...Object.fromEntries(prompts.map((p) => [p.slug, p.title])),
  };
  useEffect(() => {
    const params = new URL(location.href).searchParams;
    const selected = (side: string) => prompts.find((p) => p.slug === params.get(side))?.slug || '';
    setSlugs({ left: selected('left'), right: selected('right') });
    if (!selected('left') && selected('right')) setActive('right');
    const sync = () => setEditing(location.hash === '#drafts');
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  function change(side: (typeof sides)[number], slug: string) {
    setSlugs({ ...slugs, [side]: slug });
    setActive(side);
    const url = new URL(location.href);
    if (slug) url.searchParams.set(side, slug);
    else url.searchParams.delete(side);
    history.replaceState(history.state, '', url);
  }
  const items = sides.map((side) => prompts.find((p) => p.slug === slugs[side]));
  return (
    <>
      <div className="compare-mode" role="group" aria-label="Comparison mode">
        {['Library templates', 'My drafts'].map((label, i) => (
          <button
            key={label}
            className={editing === Boolean(i) ? 'btn' : 'btn secondary'}
            aria-pressed={editing === Boolean(i)}
            onClick={() => {
              const url = new URL(location.href);
              url.hash = i ? 'drafts' : '';
              history.replaceState(history.state, '', url);
              setEditing(Boolean(i));
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={!editing}>
        <DraftComparison />
      </div>
      <div hidden={editing}>
        <div className="duo compare">
          <div className="compare-tabs">
            {sides.map((side) => (
              <button key={side} aria-pressed={active === side} onClick={() => setActive(side)}>
                {labels[side]}
              </button>
            ))}
          </div>
          {sides.map((side, i) => {
            const p = items[i];
            return (
              <div className="stack comparison-side" key={side}>
                <label className="stack sm">
                  {labels[side]}
                  <Select
                    name={side}
                    label={labels[side]}
                    options={options}
                    value={slugs[side]}
                    onChange={(slug) => change(side, slug)}
                  />
                </label>
                <div className={'comparison' + (active === side ? ' current' : '')}>
                  {p ? (
                    <div className="stack">
                      <h2 className="heading">{p.title}</h2>
                      <Info p={p} other={items[1 - i]} />
                      <PromptBox p={p}>
                        <Highlight text={p.promptText} />
                      </PromptBox>
                      <div className="between actions">
                        <More href={'/prompts/' + p.slug + '/'}>View full prompt</More>
                        <More href={'/prompt-builder/?prompt=' + p.slug}>Prompt Builder</More>
                      </div>
                      <h3 className="heading">Variables</h3>
                      <ul>
                        {p.variables.map((v) => (
                          <li key={v.name}>
                            [{v.name}] {v.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="blank">Select a prompt from the dropdown above</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
