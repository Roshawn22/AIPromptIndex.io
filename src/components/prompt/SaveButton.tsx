import { useState } from 'react';
import { Favorites, useFavorites } from './Favorites';

export interface SaveButtonLabels {
  save: string;
  saved: string;
  unsaveAria: string;
  unavailable: string;
}

const ENGLISH_LABELS: SaveButtonLabels = {
  save: 'Save',
  saved: 'Saved',
  unsaveAria: 'Unsave prompt',
  unavailable: 'Could not save this prompt.',
};

interface SaveButtonProps {
  promptSlug: string;
  // Localized pages pass their own labels (common.json "save"); English is the default.
  labels?: Partial<SaveButtonLabels>;
}

function LocalizedSave({ promptSlug, labels: overrides }: SaveButtonProps) {
  const labels = { ...ENGLISH_LABELS, ...overrides };
  const { items, ready, toggle } = useFavorites();
  const saved = items.includes(promptSlug);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function click() {
    if (!toggle || pending) return;
    setPending(true);
    setFailed(false);
    try {
      await toggle(promptSlug);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={click}
        disabled={!ready || pending}
        aria-pressed={saved}
        aria-label={saved ? labels.unsaveAria : labels.save}
        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium"
      >
        <HeartIcon filled={saved} />
        {saved ? labels.saved : labels.save}
      </button>
      {failed && <span role="alert">{labels.unavailable}</span>}
    </div>
  );
}

export default function SaveButton(props: SaveButtonProps) {
  return (
    <Favorites>
      <LocalizedSave {...props} />
    </Favorites>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className="h-4 w-4"
      fill={filled ? 'currentColor' : 'none'}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
      />
    </svg>
  );
}
