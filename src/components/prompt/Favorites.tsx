import { createContext, useContext, useState, type ReactNode } from 'react';
import { ConvexProviderWithAuth, useConvexAuth, useMutation, useQuery } from 'convex/react';
import { useClerkSingleton, useConvexAuthFromClerkSingleton } from './SaveButton';
import { getConvexClient } from '../../lib/convex';
import { api } from '../../lib/convexApi';
import { trackPromptSave } from '../../lib/analytics';
import Icon from '../ui/Icon';

interface FavoritesState {
  items: string[];
  ready: boolean;
  signIn?: () => void;
  toggle?: (slug: string) => Promise<void>;
}
const Context = createContext<FavoritesState>({ items: [], ready: false });
export const useFavorites = () => useContext(Context);

function Connected({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, openSignIn, clerkSupported } = useClerkSingleton();
  const { isAuthenticated } = useConvexAuth();
  const items: string[] | undefined = useQuery(
    api.collections.getUserFavorites,
    isAuthenticated ? {} : 'skip',
  );
  const save = useMutation(api.collections.savePrompt),
    remove = useMutation(api.collections.removePrompt);
  const ready = clerkSupported && isLoaded && (!isSignedIn || !!items);
  async function toggle(promptSlug: string) {
    const saved = items?.includes(promptSlug);
    await (saved ? remove : save)({ promptSlug });
    trackPromptSave(promptSlug, !saved);
  }
  return (
    <Context.Provider
      value={{ items: items ?? [], ready, signIn: isSignedIn ? undefined : openSignIn, toggle }}
    >
      {children}
    </Context.Provider>
  );
}
export function Favorites({ children }: { children: ReactNode }) {
  const client = getConvexClient();
  if (!client) return <>{children}</>;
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
  const { items, ready, signIn, toggle } = useFavorites();
  const [pending, setPending] = useState(false),
    [error, setError] = useState(false);
  const saved = items.includes(slug);
  async function click() {
    if (signIn) {
      signIn();
      return;
    }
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
        title={ready ? label : 'Saving unavailable'}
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
