// Only the verified public listing may appear in static HTML.
export function extensionStoreUrl(id?: string) {
  const value = id?.trim();
  if (!value) return undefined;
  if (value !== 'fllepjkecegcojnodiinfckancijblmp') {
    throw new Error('Set PUBLIC_PROMPT_EXTENSION_ID to the AI Prompt Index Chrome Web Store ID.');
  }
  return 'https://chromewebstore.google.com/detail/' + value;
}

let availability: Promise<boolean> | undefined;

export function storeAvailable(): Promise<boolean> {
  const id = import.meta.env.PUBLIC_PROMPT_EXTENSION_ID?.trim();
  if (!id) return Promise.resolve(false);
  return availability ??= fetch('/api/extension-status/', { signal: AbortSignal.timeout(8000) })
    .then(async response => response.ok && (await response.json()).id === id)
    .catch(() => false);
}
