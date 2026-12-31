import { useCallback, useEffect, useState } from 'react';
import { ClerkProvider, SignedIn, SignedOut, SignInButton, UserButton, useAuth } from '@clerk/clerk-react';
import { CheckoutButton, SubscriptionDetailsButton } from '@clerk/clerk-react/experimental';
import { ConvexHttpClient } from 'convex/browser';
import { getClerkPublishableKey, isClerkSupportedOnThisOrigin } from '../../lib/clerkEnv';
import { getConvexUrl } from '../../lib/convex';
import { storeListed } from '../../lib/extension';
import { api } from '../../lib/convexApi';

type Membership = { active: boolean; plan: string };

function Account({ url, available, recheck }: { url: string; available?: boolean; recheck: () => void }) {
  const { getToken } = useAuth();
  const [membership, setMembership] = useState<Membership>();
  const [busy, setBusy] = useState(true);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [purchased, setPurchased] = useState(false);
  const client = useCallback(async () => {
    const token = await getToken({ template: 'convex' });
    if (!token) throw Error('Signed out');
    const convex = new ConvexHttpClient(url);
    convex.setAuth(token);
    return convex;
  }, [getToken]);

  const refresh = useCallback(async () => {
    setBusy(true);
    setMessage('');
    setCode('');
    try {
      const result = await (await client()).action(api.pro.membership, {});
      setMembership(result);
    } catch {
      setMembership(undefined);
      setMessage('We could not verify your plan. Please try again or contact support.');
    } finally {
      setBusy(false);
    }
  }, [client]);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (!code) return;
    const timer = window.setTimeout(() => setCode(''), 300_000);
    return () => window.clearTimeout(timer);
  }, [code]);

  async function link(revoke: boolean) {
    if (revoke && !window.confirm('Disconnect every extension and invalidate all unused codes?')) return;
    setBusy(true);
    setCode('');
    setMessage('');
    try {
      const convex = await client();
      if (revoke) {
        await convex.mutation(api.pro.revokeAll, {});
        setMessage('All device connections revoked.');
      } else {
        setCode(await convex.action(api.pro.connect, {}));
      }
    } catch {
      setMessage('Could not update your devices. Check your plan and try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      {busy ? <p role="status">Checking your account…</p> : membership?.active ? (
        <>
          <strong>Pro is active</strong>
          <p>Open Pro in the side panel and paste your code. Each code works once for five minutes. Only use it in your own AI Prompt Index extension.</p>
          {code && (
            <div className="stack">
              <input aria-label="Connection code" readOnly value={code} onFocus={event => event.target.select()} />
              <button className="btn" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code);
                  setMessage('Code copied.');
                } catch {
                  setMessage('Select the connection code and copy it manually.');
                }
              }}>Copy connection code</button>
            </div>
          )}
          <button className={code ? 'link' : 'btn'} onClick={() => link(false)}>
            {code ? 'Replace code' : 'Get connection code'}
          </button>
        </>
      ) : membership && available && !purchased ? (
        <CheckoutButton planId={membership.plan} planPeriod="month" for="user" newSubscriptionRedirectUrl="/pro/"
          onSubscriptionComplete={() => { setPurchased(true); void refresh(); }}>
          <button className="btn">Upgrade to Pro</button>
        </CheckoutButton>
      ) : purchased ? <p>Checkout completed. Refresh your plan once the subscription is active.</p>
        : membership && available === false ? <p>Pro signup is unavailable right now. Select Refresh plan to try again.</p> : null}
      {!busy && (
        <>
          {membership && (available || membership.active) && (
            <SubscriptionDetailsButton for="user" onSubscriptionCancel={() => window.location.reload()}>
              <button className="link">Manage subscription</button>
            </SubscriptionDetailsButton>
          )}
          <button className="link" onClick={() => { recheck(); void refresh(); }}>Refresh plan</button>
          <button className="link" onClick={() => link(true)}>Disconnect all devices</button>
        </>
      )}
      <span className="sm" role="status">{message}</span>
    </div>
  );
}

function Session({ url }: { url: string }) {
  const [available, setAvailable] = useState<boolean>(); // Undefined until the first check ends.
  const recheck = useCallback(() => { void storeListed().then(listed => setAvailable(listed === true)); }, []);
  useEffect(recheck, [recheck]);
  const { userId, isLoaded } = useAuth();
  if (!isLoaded) return <p>Loading sign-in…</p>;
  return (
    <>
      <SignedOut>
        <SignInButton mode="modal" forceRedirectUrl="/pro/" signUpForceRedirectUrl="/pro/">
          <button className={available ? 'btn' : 'btn secondary'}>{available ? 'Sign in to get Pro' : 'Sign in to manage your account'}</button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <div className="actions"><UserButton /> Your account</div>
        <Account key={userId} url={url} available={available} recheck={recheck} />
      </SignedIn>
    </>
  );
}

export default function ProAccount() {
  const key = getClerkPublishableKey();
  const url = getConvexUrl();
  if (!url || !key || !isClerkSupportedOnThisOrigin(key)) return <p>Sign-in is unavailable on this site.</p>;
  return <ClerkProvider publishableKey={key}><Session url={url} /></ClerkProvider>;
}
