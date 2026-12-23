import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ConvexProviderWithAuth, useConvexAuth, useMutation, useQuery } from 'convex/react';
import { useClerkSingleton, useConvexAuthFromClerkSingleton } from './clerk';
import {
  readGuest,
  readRecent,
  toggleGuest,
  libraryChange,
  historyPaused,
} from '../../lib/browser-library';
import { getConvexClient } from '../../lib/convex';
import { api } from '../../lib/convexApi';
import { trackPromptSave } from '../../lib/analytics';
import Icon from '../ui/Icon';

interface FavoritesState {
  items: string[];
  ready: boolean;
  account?: boolean;
  importOne?: (slug: string) => Promise<void>;
  guest: string[];
  recent: string[];
  paused: boolean;
  unavailable?: boolean;
  signIn?: () => void;
  toggle?: (slug: string) => Promise<void>;
}
const empty = { guest: [] as string[], recent: [] as string[], paused: false, unavailable: false };
const Context = createContext<FavoritesState>({ ...empty, items: [], ready: false });

export function BrowserLibrary({
  children,
  cloud,
  signIn,
  waiting,
}: {
  waiting?: boolean;
  children: ReactNode;
  cloud?: Pick<FavoritesState, 'items' | 'ready' | 'toggle' | 'importOne'>;
  signIn?: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [lists, setLists] = useState(empty);
  useEffect(() => {
    function refresh() {
      const next = { ...empty };
      try {
        next.guest = readGuest();
      } catch {
        next.unavailable = true;
      }
      try {
        next.recent = readRecent();
        next.paused = historyPaused();
      } catch {
        next.unavailable = true;
      }
      setLists(next);
    }
    refresh();
    setMounted(true);
    const events = ['storage', libraryChange, 'pageshow'];
    events.forEach((name) => window.addEventListener(name, refresh));
    return () => events.forEach((name) => window.removeEventListener(name, refresh));
  }, []);
  async function toggle(slug: string) {
    const added = toggleGuest(slug);
    trackPromptSave(slug, added, 'guest');
  }
  return (
    <Context.Provider
      value={{
        ...lists,
        items: lists.guest,
        ready: mounted && !waiting,
        toggle,
        signIn,
        account: !!cloud,
        ...cloud,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useFavorites = () => useContext(Context);

function Connected({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, openSignIn, clerkSupported } = useClerkSingleton();
  const { isAuthenticated } = useConvexAuth();
  const items: string[] | undefined = useQuery(
    api.collections.getUserFavorites,
    isAuthenticated && isSignedIn ? {} : 'skip',
  );
  const save = useMutation(api.collections.savePrompt),
    remove = useMutation(api.collections.removePrompt);
  // Let Clerk restore the session before enabling guest changes, but tolerate blocked scripts.
  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const timer = window.setTimeout(() => setDelayed(true), 3000);
    return () => window.clearTimeout(timer);
  }, [isLoaded]);
  if (!isSignedIn) {
    return (
      <BrowserLibrary
        waiting={!isLoaded && !delayed}
        signIn={clerkSupported && isLoaded ? openSignIn : undefined}
      >
        {children}
      </BrowserLibrary>
    );
  }
  async function toggle(promptSlug: string) {
    const saved = items?.includes(promptSlug);
    await (saved ? remove : save)({ promptSlug });
    trackPromptSave(promptSlug, !saved, 'account');
  }
  async function importOne(promptSlug: string) {
    await save({ promptSlug });
    trackPromptSave(promptSlug, true, 'import');
  }
  return (
    <BrowserLibrary
      cloud={{ items: items ?? [], ready: !!items, toggle, importOne: items ? importOne : undefined }}
    >
      {children}
    </BrowserLibrary>
  );
}
export function Favorites({ children }: { children: ReactNode }) {
  const client = getConvexClient();
  if (!client) return <BrowserLibrary>{children}</BrowserLibrary>;
  return (
    <ConvexProviderWithAuth client={client} useAuth={useConvexAuthFromClerkSingleton}>
      <Connected>{children}</Connected>
    </ConvexProviderWithAuth>
  );
}
export function Bookmark({
  slug,
  title,
  compact = false,
}: {
  slug: string;
  title: string;
  compact?: boolean;
}) {
  const { items, ready, account, toggle } = useFavorites();
  const [pending, setPending] = useState(false),
    [error, setError] = useState(false);
  const saved = items.includes(slug);
  async function click() {
    if (pending || !ready) return;
    setPending(true);
    try {
      await toggle?.(slug);
    } catch {
      setError(true);
      window.setTimeout(() => setError(false), 3000);
    } finally {
      setPending(false);
    }
  }
  const label = saved ? 'Saved' : 'Save';
  return (
    <>
      <button
        type="button"
        className={(compact ? 'circle plain' : 'btn secondary') + ' save'}
        aria-label={label + ' · ' + title}
        title={
          ready ? label + (account ? ' in your account' : ' in this browser') : 'Loading saved prompts'
        }
        aria-pressed={saved}
        disabled={!ready || pending}
        onClick={click}
      >
        <Icon name="bookmark" />
        {!compact && <span>{label}</span>}
      </button>
      {error && (
        <span className="toast sm" role="alert">
          Couldn’t save that change. Please try again.
        </span>
      )}
    </>
  );
}
export default function SavePrompt({ slug, title }: { slug: string; title: string }) {
  return (
    <Favorites>
      <Bookmark slug={slug} title={title} />
    </Favorites>
  );
}
