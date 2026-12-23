// Browser-wide, independent of any account. Never persist drafts or field values.
const savedKey = 'aipi:saved:v1';
const recentKey = 'aipi:recent:v1';
const pauseKey = 'aipi:history-paused';
export const libraryChange = 'aipi:library-change';

function read(key: string) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error('Unreadable library');
  return [
    ...new Set(value.filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]{1,160}$/.test(s))),
  ];
}

export const readGuest = () => read(savedKey);
export const readRecent = () => read(recentKey).slice(0, 12);
export const historyPaused = () => localStorage.getItem(pauseKey) === '1';

function write(key: string, value: string | null) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  window.dispatchEvent(new Event(libraryChange));
}

export function toggleGuest(slug: string) {
  const current = readGuest();
  const add = !current.includes(slug);
  write(savedKey, JSON.stringify(add ? [slug, ...current] : current.filter((s) => s !== slug)));
  return add;
}

export function rememberPrompt(slug: string) {
  try {
    if (historyPaused()) return;
    const recent = readRecent();
    if (recent[0] !== slug)
      write(recentKey, JSON.stringify([slug, ...recent.filter((s) => s !== slug)].slice(0, 12)));
  } catch {
    // Private browsing and storage restrictions must not block viewing a prompt.
  }
}

export const clearRecent = () => write(recentKey, null);
export const pauseHistory = (paused: boolean) => write(pauseKey, paused ? '1' : null);
