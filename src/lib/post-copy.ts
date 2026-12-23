import { trackEvent } from './analytics';

const key = 'api:post-copy:v1';
const ends = Date.parse('2027-01-21T08:00:00Z');

// One assignment per eligible tab. Store no prompt, user ID or clipboard data.
export function beginPostCopyTest() {
  try {
    if (
      Date.now() >= ends ||
      !/\bChrome\//.test(navigator.userAgent) ||
      /Android|Mobile|Edg\/|OPR\//.test(navigator.userAgent) ||
      sessionStorage.getItem(key)
    )
      return false;
    const arm = Math.random() < 0.5 ? 'control' : 'offer';
    sessionStorage.setItem(key, arm);
    trackEvent(arm === 'offer' ? 'post_copy_offer' : 'post_copy_control');
    return arm === 'offer';
  } catch {
    return false;
  }
}

// Count the first extension link and first store click separately in either arm.
export function trackPostCopyOutcome(store: boolean) {
  try {
    if (Date.now() >= ends) return;
    const arm = sessionStorage.getItem(key);
    if (arm !== 'control' && arm !== 'offer') return;
    for (const result of ['click', 'store'] as const) {
      if (!store && result === 'store') continue;
      const flag = key + ':' + result;
      if (sessionStorage.getItem(flag)) continue;
      sessionStorage.setItem(flag, '1');
      trackEvent(`post_copy_${arm}_${result}`);
    }
  } catch {
    // Blocked storage must never interfere with a link.
  }
}
