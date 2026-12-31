// Google returns HTTP 200 even for unpublished items. Require the listing's
// public product name and canonical ID before offering installation or checkout.
// Only a completed check may answer `id: null`, because pages then remove their
// install links. A timeout or store error returns 503 and is never cached.
export default async function extensionStatus(_request, response) {
  const id = process.env.PUBLIC_PROMPT_EXTENSION_ID?.trim();
  let published = false;
  let checked = true;
  if (id === 'fllepjkecegcojnodiinfckancijblmp') {
    checked = false;
    try {
      const result = await fetch('https://chromewebstore.google.com/detail/' + id + '?hl=en', {
        signal: AbortSignal.timeout(5000),
      });
      const url = new URL(result.url);
      if (result.ok && url.origin === 'https://chromewebstore.google.com') {
        const html = await result.text();
        published = url.pathname.endsWith('/' + id) && !url.pathname.includes('/empty-title/') &&
          /<title[^>]*>AI Prompt Index - Chrome Web Store<\/title>/i.test(html);
        checked = true;
      }
    } catch {
      // A transient store error must never enable checkout.
    }
  }
  if (!checked) {
    response.setHeader('Cache-Control', 'no-store');
    response.status(503).json({ error: 'Could not check the listing' });
    return;
  }
  response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=600');
  response.status(200).json({ id: published ? id : null });
}
