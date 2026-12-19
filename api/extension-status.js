// Google returns HTTP 200 even for unpublished items. Require the listing's
// public product name and canonical ID before offering installation or checkout.
export default async function extensionStatus(_request, response) {
  const id = process.env.PUBLIC_PROMPT_EXTENSION_ID?.trim();
  let published = false;
  if (id === 'fllepjkecegcojnodiinfckancijblmp') {
    try {
      const result = await fetch('https://chromewebstore.google.com/detail/' + id + '?hl=en', {
        signal: AbortSignal.timeout(5000),
      });
      const url = new URL(result.url);
      if (result.ok && url.origin === 'https://chromewebstore.google.com' &&
          url.pathname.endsWith('/' + id) && !url.pathname.includes('/empty-title/')) {
        const html = await result.text();
        published = /<title[^>]*>AI Prompt Index - Chrome Web Store<\/title>/i.test(html);
      }
    } catch {
      // A transient store error must never enable checkout.
    }
  }
  response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=600');
  response.status(200).json({ id: published ? id : null });
}
