import { useState } from 'react';
import { beginPostCopyTest } from '../../lib/post-copy';

export function useCopyOffer() {
  const [shownFor, show] = useState('');
  return {
    copied(slug: string) {
      if (beginPostCopyTest()) show(slug);
    },
    offer(slug: string) {
      if (shownFor !== slug) return null;
      return (
        <div className="inline sm copy-offer">
          <a className="link" href="/extension/#demo" data-extension-placement="after-copy">
            Keep prompts beside your chat. Try the Chrome demo
          </a>
          <button
            type="button"
            className="quiet"
            onClick={() => show('')}
            aria-label="Dismiss Chrome suggestion"
          >
            Dismiss
          </button>
        </div>
      );
    },
  };
}
