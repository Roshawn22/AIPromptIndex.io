// Only the verified public listing may appear in static HTML.
export function extensionStoreUrl(id?: string) {
  const value = id?.trim();
  if (!value) return undefined;
  if (value !== 'fllepjkecegcojnodiinfckancijblmp') {
    throw new Error('Set PUBLIC_PROMPT_EXTENSION_ID to the AI Prompt Index Chrome Web Store ID.');
  }
  return 'https://chromewebstore.google.com/detail/' + value;
}

let check: Promise<boolean | undefined> | undefined;

// true: listed. false: the store has no such listing. undefined: the check failed.
// Only a positive answer is kept, so a later call can recover from a failure.
export function storeListed(): Promise<boolean | undefined> {
  const id = import.meta.env.PUBLIC_PROMPT_EXTENSION_ID?.trim();
  if (!id) return Promise.resolve(false);
  return check ??= fetch('/api/extension-status/', { signal: AbortSignal.timeout(8000) })
    .then(async response => {
      const listed = response.ok ? (await response.json()).id : undefined;
      return listed === id || (listed === null ? false : undefined);
    })
    .catch(() => undefined)
    .then(listed => {
      if (!listed) check = undefined;
      return listed;
    });
}
