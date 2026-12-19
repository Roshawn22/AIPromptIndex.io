// Keep the preview available until this extension has its own published listing.
export function extensionStoreUrl(id?: string) {
  const value = id?.trim();
  if (!value) return undefined;
  if (!/^[a-p]{32}$/.test(value) || value === 'ibdoedfejahgdchlhfhglhddenoomcno') {
    throw new Error('Set PUBLIC_PROMPT_EXTENSION_ID to the AI Prompt Index Chrome Web Store ID.');
  }
  return 'https://chromewebstore.google.com/detail/' + value;
}
