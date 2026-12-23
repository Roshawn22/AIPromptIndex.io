import LibraryTools from './LibraryTools';
import { rememberPrompt } from '../../lib/browser-library';
import { useCopyOffer } from './useCopyOffer';
import { useState, useEffect, useMemo, useRef } from 'react';
import { TOOL_DISPLAY_NAMES as tools, CATEGORY_DISPLAY_NAMES as cats } from '../../lib/constants';
import { dailyPrompt, type Entry } from '../../lib/library';
import { trackEvent, trackPromptView, trackSearchResults } from '../../lib/analytics';
import Icon from '../ui/Icon';
import { Bookmark, BrowserLibrary, Favorites, useFavorites } from './Favorites';
import { Select, Search, Tag, Copy, Highlight, More } from './Controls';
import QuickStart from './QuickStart';

type Props = {
  prompts: Entry[];
  home?: boolean;
  library?: boolean;
  fixedTool?: boolean;
  fixedCategory?: boolean;
  countLabel?: string;
};
const collections = [
  ['AI Prompt Templates', '/best/prompt-templates/'],
  ['Best ChatGPT Prompts', '/best/chatgpt-prompts/'],
  ['Best Claude Prompts', '/best/claude-prompts/'],
  ['Best Coding Prompts', '/best/coding-prompts/'],
  ['All Collections', '/best/'],
];
const levels = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const initial = { q: '', tool: '', category: '', difficulty: '', sort: '', saved: false, recent: false, page: 1 };
type State = typeof initial;

type LibraryView = 'saved' | 'recent' | 'all';
function recordLibraryCopy(view: LibraryView) {
  if (view !== 'all') trackEvent(view === 'saved' ? 'saved_library_copied' : 'recent_library_copied');
}

function Preview({ p, daily, view, onClose }: { p: Entry; daily: boolean; view: LibraryView; onClose: () => void }) {
  const { copied, offer } = useCopyOffer();
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = modal.current!;
    el.showModal();
    rememberPrompt(p.slug);
    trackPromptView(p.slug, p.tool, p.category);
    return () => el.close();
  }, [p.slug, p.tool, p.category]);
  return (
    <dialog
      ref={modal}
      aria-labelledby="preview-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === modal.current) {
          const box = modal.current!.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            modal.current!.close();
        }
      }}
    >
      <div className="stack">
        <div className="between">
          <div className="inline sm">
            {daily && <strong className="link">Prompt of the Day</strong>}
            <Tag category={p.category} />
            {tools[p.tool]}
          </div>
          <button className="circle plain" aria-label="Close" onClick={() => modal.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <div className="between">
          <h2 className="heading" id="preview-title">{p.title}</h2>
          <Bookmark compact slug={p.slug} title={p.title} />
        </div>
        <pre className="code">
          <Highlight text={p.promptText} />
        </pre>
      </div>
      <div className="between dialog-foot">
        <More href={'/prompts/' + p.slug + '/'}>View full prompt details</More>
        <Copy
          p={p}
          onSuccess={() => { recordLibraryCopy(view); copied(p.slug); }}
          onFailure={() =>
            window.getSelection()?.selectAllChildren(modal.current!.querySelector('pre')!)
          }
        />
      </div>
      {offer(p.slug)}
    </dialog>
  );
}
function CollectionLinks({ expanded = false }: { expanded?: boolean }) {
  return (
    <div className={'rail-group sm' + (expanded ? ' expanded' : '')}>
      <h2>Prompt collections</h2>
      {collections.map(([label, url], i) => (
        <a key={url} className={i === collections.length - 1 ? 'link' : 'quiet'} href={url}>
          {label}
          <Icon name="arrow" />
        </a>
      ))}
    </div>
  );
}
function Filters({ prompts, home, library, fixedTool, fixedCategory, countLabel }: Props) {
  const { copied, offer } = useCopyOffer();
  const [state, setState] = useState(initial),
    [ready, setReady] = useState(false);
  const [panel, setPanel] = useState(''),
    [preview, setPreview] = useState<{ p: Entry; daily: boolean }>();
  const section = useRef<HTMLElement>(null),
    rail = useRef<HTMLElement>(null);
  const favorites = useFavorites();
  const { q, tool, category, difficulty, sort, saved, recent } = state;
  const view = saved ? 'saved' : recent ? 'recent' : 'all';
  useEffect(() => {
    if (!ready || !library || view === 'all') return;
    trackEvent(view === 'saved' ? 'saved_library_opened' : 'recent_library_opened');
  }, [ready, library, view]);
  const emptyLibrary = (saved && favorites.ready && !favorites.items.length) ||
    (recent && !favorites.recent.length);
  const showSaved = favorites.ready && favorites.items.length > 0;
  const showRecent = !favorites.paused && favorites.recent.length > 0;
  const choices = {
    tool: { '': 'All Tools', ...tools },
    category: { '': 'All Categories', ...cats },
    difficulty: { '': 'All Levels', ...levels },
    sort: { '': recent ? 'Recently viewed' : home || library ? 'Featured First' : 'Default order', newest: 'Newest', az: 'A-Z' },
  };
  type Filter = keyof typeof choices;
  const keys = (['tool', 'category', 'difficulty', 'sort'] as Filter[]).filter(
    (key) =>
      !(
        (fixedTool && key === 'tool') ||
        (fixedCategory && key === 'category') ||
        (home && key === 'difficulty')
      ),
  );
  const selected = keys.filter((k) => state[k]);
  const active = Boolean(selected.length || q);
  function update(values: Partial<State>) {
    setState((s) => ({ ...s, page: 1, ...values }));
  }
  function toggle(id: string) {
    setPanel((v) => (v === id ? '' : id));
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const next = {
      ...initial,
      q: params.get('q') || '',
      page: Math.max(1, Math.floor(Number(params.get('page')) || 1)),
      saved: !!library && params.has('saved'),
      recent: !!library && !params.has('saved') && params.has('recent'),
    };
    for (const key of keys) {
      const val = params.get(key);
      if (val && Object.hasOwn(choices[key], val)) next[key] = val;
    }
    if (library && !params.has('category') && params.get('type') === 'image')
      next.category = 'image-generation';
    setState(next);
    setReady(true);
  }, []);
  const matches = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/);
    const result = prompts.filter(
      (p) =>
        (!saved || favorites.items.includes(p.slug)) &&
        (!recent || favorites.recent.includes(p.slug)) &&
        (!tool || p.tool === tool) &&
        (!category || p.category === category) &&
        (!difficulty || p.difficulty === difficulty) &&
        terms.every((term) =>
          [p.title, p.description, ...p.tags, cats[p.category], tools[p.tool], p.slug]
            .join(' ')
            .toLowerCase()
            .includes(term),
        ),
    );
    if (recent && !sort) result.sort((a,b) => favorites.recent.indexOf(a.slug) - favorites.recent.indexOf(b.slug));
    if (sort === 'az') result.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'newest') result.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
    return result;
  }, [q, category, tool, difficulty, sort, saved, recent, prompts, favorites.items, favorites.recent]);
  const total = matches.length,
    page = Math.max(1, Math.min(Math.ceil(total / 8), state.page)),
    start = (page - 1) * 8;
  useEffect(() => {
    const trimmed = q.trim();
    if (!ready || trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      trackSearchResults(total, trimmed.length);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [ready, q, total]);
  useEffect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    for (const [k, v] of Object.entries({ ...state, page })) {
      if (!v || (k === 'page' && page === 1)) url.searchParams.delete(k);
      else url.searchParams.set(k, v === true ? '1' : String(v));
    }
    if (library) url.searchParams.delete('type');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }, [ready, state, page, library]);
  useEffect(() => {
    if (!home || !rail.current) return;
    const nav = rail.current;
    function fit() {
      const buttons = Array.from(nav.querySelectorAll('button'));
      buttons.forEach((b) => (b.hidden = false));
      if (!matchMedia('(width < 720px)').matches || panel === 'categories') return;
      const active = buttons.find((b) => b.getAttribute('aria-pressed') === 'true')!;
      const priority = [...new Set([buttons[0], active, ...buttons])];
      const widths = priority.map((b) => b.offsetWidth);
      let used = 0;
      priority.forEach((b, i) => {
        const end = used + widths[i] + (used ? 2 : 0);
        if (end <= nav.clientWidth || b === active) used = end;
        else b.hidden = true;
      });
    }
    const observer = new ResizeObserver(fit);
    observer.observe(nav);
    fit();
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [category, home, panel]);
  function reset() {
    setState({ ...initial, recent, saved });
    setPanel('');
    section.current?.querySelector('input')?.focus();
  }
  function move(by: number) {
    update({ page: page + by });
    section.current?.closest('.catalog')?.scrollIntoView({ block: 'start' });
    requestAnimationFrame(() =>
      section.current?.querySelector<HTMLElement>('.result .title')?.focus({ preventScroll: true }),
    );
  }
  function select(key: Filter) {
    return (
      <Select
        key={key}
        name={key}
        label={
          {
            category: 'Category',
            tool: 'Filter by tool',
            difficulty: 'Difficulty',
            sort: 'Sort prompts',
          }[key]
        }
        value={state[key]}
        options={choices[key]}
        onChange={(value) => update({ [key]: value })}
      />
    );
  }
  const dialog = preview && <Preview {...preview} view={view} onClose={() => setPreview(undefined)} />;
  const search = <Search value={q} onChange={(q) => update({ q })} />;
  const filterToggle = (
    <button
      className={
        home
          ? 'compact-control filters-toggle' + (tool || sort ? ' has-filters' : '')
          : 'btn secondary' + (selected.length ? ' applied' : '')
      }
      aria-label="Filter and sort prompts"
      aria-expanded={panel === 'filters'}
      onClick={() => toggle('filters')}
    >
      <Icon name="sliders" />
      {!home && <>Filters{selected.length > 0 && <span>{selected.length}</span>}</>}
    </button>
  );
  const clear = (
    <button className="link" onClick={reset}>
      Clear filters
    </button>
  );
  const strip = home && (
    <aside>
      <h2 className="rail-heading">Browse by category</h2>
      <div className="category-strip">
        <nav
          ref={rail}
          aria-label="Browse by category"
          className={panel === 'categories' ? 'expanded' : ''}
        >
          {Object.entries({ '': 'All Prompts', ...cats }).map(([id, name]) => (
            <button
              key={id}
              className="rail"
              aria-pressed={category === id}
              onClick={() => {
                setPanel('');
                update({ category: id });
              }}
            >
              {name}
              <span>{id ? prompts.filter((p) => p.category === id).length : prompts.length}</span>
            </button>
          ))}
        </nav>
        <button
          className="compact-control categories-toggle"
          aria-label="Browse by category"
          aria-expanded={panel === 'categories'}
          onClick={() => toggle('categories')}
        >
          <Icon name="down" />
        </button>
      </div>
      <CollectionLinks />
    </aside>
  );
  return (
    <div
      className="catalog"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setPanel('');
      }}
    >
      {home && (
        <div className="overview between">
          <div>
            <h1 className="display">The AI Prompt Library</h1>
            {showSaved || showRecent ? (
              <nav className="return-links inline sm" aria-label="Return to your prompts">
                {showSaved && <a className="link" href="/prompts/?saved=1">Saved prompts</a>}
                {showRecent && <a className="link" href="/prompts/?recent=1">Recently viewed</a>}
              </nav>
            ) : (
              <p>Choose a prompt and paste it into your chat.</p>
            )}
            <a className="library-extension inline link sm" href="/extension/" data-extension-placement="library-search">
              <Icon name="panel" /> Try the Chrome extension <Icon name="arrow" />
            </a>
          </div>
          <div className="quick-links">
            <button
              className="btn secondary"
              onClick={() => setPreview({ p: dailyPrompt(prompts), daily: true })}
            >
              <Icon name="day" />
              Prompt of the Day
              <Icon name="arrow" />
            </button>
            <button
              className="compact-control collections-toggle"
              aria-expanded={panel === 'collections'}
              onClick={() => toggle('collections')}
            >
              <Icon name="folder" />
              Collections
              <Icon name="down" />
            </button>
          </div>
          {panel === 'collections' && <CollectionLinks expanded />}
        </div>
      )}
      <div className={home ? 'library' : ''}>
        {strip}
        <section ref={section} aria-label="Prompts">
          {home ? (
            <>
              <div className="toolbar">
                {search}
                {filterToggle}
                <div className={'selects' + (panel === 'filters' ? ' expanded' : '')}>
                  {select('tool')}
                  {select('sort')}
                </div>
              </div>
              <div hidden={active || page !== 1 || !!sort}><QuickStart /></div>
              {active && (
                <div className="filter-info between sm">
                  <span>
                    {[cats[category] || 'All Prompts', tools[tool], total]
                      .filter((x) => x !== undefined)
                      .join(' · ')}
                  </span>
                  {clear}
                </div>
              )}
            </>
          ) : (
            <>
              {library && (
                <LibraryTools prompts={prompts} view={view}
                  select={(view) => update({ saved: view === 'saved', recent: view === 'recent', sort: '' })} />
              )}
              <div className="listing-controls">
                <div className="toolbar">
                  {search}
                  {filterToggle}
                </div>
                {panel === 'filters' && <div className="filter-grid">{keys.map(select)}</div>}
              </div>
              <div className="between sm range">
                <div className="selection">
                  <span aria-live="polite">
                    {countLabel && total === prompts.length
                      ? countLabel
                      : total + ' prompt' + (total === 1 ? '' : 's')}
                  </span>
                  <div data-active="">
                    {selected.map((k) => {
                      const label = (choices[k] as Record<string, string>)[state[k]];
                      return (
                        <button
                          key={k}
                          className="tag remove-filter"
                          aria-label={'Remove ' + label}
                          onClick={() => update({ [k]: '' })}
                        >
                          {label}
                          <Icon name="close" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                {active && <span data-clear>{clear}</span>}
              </div>
            </>
          )}
          <div className="results" aria-live="polite">
            {matches.slice(start, start + 8).map((p) => {
              const copy = <Copy small p={p} onSuccess={() => { recordLibraryCopy(view); copied(p.slug); }} onFailure={() => setPreview({ p, daily: false })} />;
              return (
                <article className="result" key={p.slug}>
                  <div className="prompt-summary">
                    <a
                      href={'/prompts/' + p.slug + '/'}
                      className="title"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        setPreview({ p, daily: false });
                      }}
                    >
                      {p.title}
                    </a>
                    <p
                      onClick={() => {
                        if (!window.getSelection()?.toString()) setPreview({ p, daily: false });
                      }}
                    >
                      {p.description.length > 150
                        ? p.description.slice(0, 150).trimEnd() + '...'
                        : p.description}
                    </p>
                    {offer(p.slug)}
                  </div>
                  <div className="meta">
                    <span className="tool sm">{tools[p.tool]}</span>
                    <Tag category={p.category} />
                  </div>
                  {home ? (
                    copy
                  ) : (
                    <div className="inline row-actions">
                      <Bookmark compact slug={p.slug} title={p.title} />
                      {copy}
                    </div>
                  )}
                </article>
              );
            })}
            {!total && (
              <div className="empty stack">
                <h2>
                  {recent && !favorites.recent.length
                    ? favorites.paused ? 'History is paused' : 'Open a prompt to see it here'
                    : saved && !favorites.items.length
                    ? 'No saved prompts'
                    : q
                      ? 'No results for “' + q + '”'
                      : 'No matching prompts'}
                </h2>
                <div>
                  {emptyLibrary ? (
                    <>
                      {saved && <p>Choose the bookmark beside a prompt to find it here next time.</p>}
                      <button className="btn secondary" onClick={() => setState(initial)}>Browse all prompts</button>
                    </>
                  ) : active ? (
                    <button className="btn secondary" onClick={reset}>Clear filters</button>
                  ) : (
                    <button className="btn secondary" onClick={() => setState(initial)}>Browse all prompts</button>
                  )}
                </div>
              </div>
            )}
          </div>
          {total > 8 && (
            <div className="between paging sm">
              <span className="muted">
                {start + 1}–{Math.min(start + 8, total)} / {total}
              </span>
              <More href={category ? '/categories/' + category + '/' : '/categories/'}>
                {category ? cats[category] : 'View all categories'}
              </More>
              <span className="inline">
                {[-1, 1].map((dir) => (
                  <button
                    key={dir}
                    className="circle"
                    aria-label={dir < 0 ? 'Previous' : 'Next'}
                    disabled={dir < 0 ? start === 0 : start + 8 >= total}
                    onClick={() => move(dir)}
                  >
                    <Icon name={dir < 0 ? 'back' : 'arrow'} />
                  </button>
                ))}
              </span>
            </div>
          )}
        </section>
      </div>
      {home && dialog ? <Favorites>{dialog}</Favorites> : dialog}
    </div>
  );
}
export default function PromptFilter(props: Props) {
  return props.home ? (
    <BrowserLibrary><Filters {...props} /></BrowserLibrary>
  ) : (
    <Favorites>
      <Filters {...props} />
    </Favorites>
  );
}
