import { useState } from 'react';
import { useFavorites } from './Favorites';
import { clearRecent, pauseHistory } from '../../lib/browser-library';
import type { Entry } from '../../lib/library';

type View = 'all' | 'saved' | 'recent';

export default function LibraryTools({
  prompts,
  view,
  select,
}: {
  prompts: Entry[];
  view: View;
  select: (view: View) => void;
}) {
  const f = useFavorites();
  const [failure, setFailure] = useState(false);
  const [pending, setPending] = useState('');
  const imports = prompts.filter((p) => f.guest.includes(p.slug) && !f.items.includes(p.slug));
  async function act(action: () => void | Promise<void>, slug = '') {
    setPending(slug);
    setFailure(false);
    try {
      await action();
    } catch {
      setFailure(true);
    } finally {
      setPending('');
    }
  }
  return (
    <section className="personal-library sm" aria-label="My library">
      <div className="library-tabs" role="group" aria-label="Show prompts">
        <button type="button" aria-pressed={view === 'all'} onClick={() => select('all')}>
          All prompts
        </button>
        <button
          type="button"
          data-saved-only
          aria-pressed={view === 'saved'}
          onClick={() => select('saved')}
        >
          Saved <span>{f.items.length}</span>
        </button>
        <button type="button" aria-pressed={view === 'recent'} onClick={() => select('recent')}>
          Recent <span>{f.recent.length}</span>
        </button>
      </div>
      {view === 'saved' && (
        <div className="library-note">
          <span>
            {f.account
              ? 'Saved to your account.'
              : 'Bookmarks stay in this browser. You can import them after signing in.'}
          </span>
          {f.signIn && (
            <button type="button" className="link" onClick={f.signIn}>
              Sign in to sync
            </button>
          )}
          {f.importOne && imports.length > 0 && (
            <details>
              <summary>Import browser bookmarks ({imports.length})</summary>
              <p>Choose which prompts to copy to this account. The originals stay in this browser.</p>
              {imports.map((p) => (
                <div className="between" key={p.slug}>
                  <span>{p.title}</span>
                  <button
                    className="link"
                    type="button"
                    disabled={!!pending}
                    aria-label={'Import ' + p.title}
                    onClick={() => act(() => f.importOne!(p.slug), p.slug)}
                  >
                    {pending === p.slug ? 'Saving…' : 'Import'}
                  </button>
                </div>
              ))}
            </details>
          )}
        </div>
      )}
      {view === 'recent' && (
        <div className="library-note">
          <span>{f.paused ? 'History is paused.' : 'Your last 12 prompts stay in this browser.'}</span>
          <button type="button" className="link" onClick={() => act(() => pauseHistory(!f.paused))}>
            {f.paused ? 'Resume history' : 'Pause history'}
          </button>
          {!!f.recent.length && (
            <button type="button" className="link" onClick={() => act(clearRecent)}>
              Clear history
            </button>
          )}
        </div>
      )}
      {f.unavailable && (
        <p role="status">Browser storage is unavailable. Local lists may be incomplete.</p>
      )}
      {failure && <p role="alert">Couldn’t update your library. Please try again.</p>}
    </section>
  );
}
