import { useState, useEffect, useCallback, useMemo } from 'react';
import { isClerkSupportedOnThisOrigin } from '../../lib/clerkEnv';

// Clerk's loader gives up after 15s, so past this a blocked script is not coming.
const CLERK_WAIT_MS = 30_000;

type ClerkSessionLike = {
  getToken?: (options?: { template?: 'convex'; skipCache?: boolean }) => Promise<string | null>;
};

type ClerkLike = {
  loaded?: boolean;
  user?: { id?: string } | null;
  session?: ClerkSessionLike | null;
  addListener?: (listener: () => void) => (() => void) | void;
  openSignIn?: () => void;
};

declare global {
  interface Window {
    Clerk?: ClerkLike;
  }
}

function getClerk(): ClerkLike | null {
  if (typeof window === 'undefined') return null;
  return window.Clerk ?? null;
}

function getClerkSnapshot() {
  const clerk = getClerk();
  return {
    isLoaded: !!clerk?.loaded,
    isSignedIn: !!clerk?.user,
  };
}

export function useClerkSingleton() {
  const clerkSupported = useMemo(() => isClerkSupportedOnThisOrigin(), []);
  const [snapshot, setSnapshot] = useState(() =>
    clerkSupported ? getClerkSnapshot() : { isLoaded: true, isSignedIn: false },
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Live Clerk keys fail on localhost — stop polling and treat as signed-out.
    if (!clerkSupported) {
      setSnapshot({ isLoaded: true, isSignedIn: false });
      return;
    }

    let detach: (() => void) | undefined;
    const syncSnapshot = () => setSnapshot(getClerkSnapshot());

    const attachListener = () => {
      if (detach) return;
      const maybeDetach = getClerk()?.addListener?.(syncSnapshot);
      if (typeof maybeDetach === 'function') {
        detach = maybeDetach;
      }
    };

    syncSnapshot();
    attachListener();

    const startedAt = Date.now();
    const intervalId = window.setInterval(() => {
      syncSnapshot();
      attachListener();
      const timedOut = Date.now() - startedAt > CLERK_WAIT_MS;
      if ((getClerk()?.loaded && detach) || timedOut) {
        window.clearInterval(intervalId);
      }
    }, 250);

    return () => {
      window.clearInterval(intervalId);
      detach?.();
    };
  }, [clerkSupported]);

  const { isLoaded, isSignedIn } = snapshot;

  const openSignIn = useCallback(() => {
    getClerk()?.openSignIn?.();
  }, []);

  const fetchAccessToken = useCallback(async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
    const session = getClerk()?.session;
    const getToken = session?.getToken?.bind(session);
    if (typeof getToken !== 'function') return null;

    try {
      return (
        (await getToken({ template: 'convex', skipCache: forceRefreshToken })) ??
        (await getToken({ skipCache: forceRefreshToken }))
      );
    } catch {
      return null;
    }
  }, []);

  return useMemo(
    () => ({
      isLoaded,
      isSignedIn,
      clerkSupported,
      openSignIn,
      fetchAccessToken,
    }),
    [clerkSupported, fetchAccessToken, isLoaded, isSignedIn, openSignIn],
  );
}

export function useConvexAuthFromClerkSingleton() {
  const { isLoaded, isSignedIn, fetchAccessToken } = useClerkSingleton();

  return useMemo(
    () => ({
      isLoading: !isLoaded,
      isAuthenticated: isSignedIn,
      fetchAccessToken,
    }),
    [fetchAccessToken, isLoaded, isSignedIn],
  );
}
