import { rememberPrompt } from '../../lib/browser-library';
import { useEffect } from 'react';
import { trackPromptView } from '../../lib/analytics';

interface PromptViewTrackerProps {
  promptSlug: string;
  tool?: string;
  category?: string;
}

export default function PromptViewTracker({ promptSlug, tool, category }: PromptViewTrackerProps) {
  useEffect(() => {
    if (typeof window === 'undefined' || !promptSlug) return;

    rememberPrompt(promptSlug);
    const storageKey = `prompt_viewed:${window.location.pathname}:${promptSlug}`;
    try {
      if (window.sessionStorage.getItem(storageKey) === '1') return;
      window.sessionStorage.setItem(storageKey, '1');
    } catch { /* A blocked session store only disables deduplication. */ }

    trackPromptView(promptSlug, tool || 'unknown', category || 'unknown');
  }, [promptSlug, tool, category]);

  return null;
}
