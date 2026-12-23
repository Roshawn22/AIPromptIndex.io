// Hosted whoami combines subscription credits and purchased credits. Keep an
// independently verified upper bound on purchased credits until the next reset.
// This is a circuit breaker, not an atomic reservation across workspace clients.
const blocked = 'OpenSEO budget check blocked metered requests. Verify the workspace reserve and renewal date.';
const buffer = 1000;

export function budgetedCalls(call, policy, now = Date.now) {
  let ceiling;
  let stopped = false;
  return async (tool, args) => {
    if (stopped) throw new Error(blocked);
    // Also reject overlapping calls. Reopen only after a successful response.
    stopped = true;
    try {
      const { reserve, balance, expires } = JSON.parse(policy);
      const remaining = Date.parse(expires) - now();
      if (!Number.isSafeInteger(reserve) || reserve < 0 ||
          !Number.isSafeInteger(balance) || balance <= reserve ||
          !(remaining > 0 && remaining <= 31 * 86400000)) throw new Error(blocked);
      const account = await call('whoami', {});
      const credits = account.creditsRemaining;
      if (account.mode !== 'hosted' || !Number.isSafeInteger(credits) ||
          credits > (ceiling ?? balance) || credits <= reserve + buffer ||
          (ceiling !== undefined && ceiling - credits >= buffer) ||
          Date.parse(expires) <= now()) throw new Error(blocked);
      ceiling = credits;
    } catch {
      throw new Error(blocked);
    }
    const result = await call(tool, args);
    stopped = false;
    return result;
  };
}
