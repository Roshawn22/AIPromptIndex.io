# Review criteria — AI Prompt Index

Linear's Review agent reads this file on every pull request in this repository. The rules come from the documents pinned on the WriteQuest team home in Linear ("Agent Rules (all projects)"). Raise a finding only for lines this pull request adds or changes, unless a section says otherwise. Each finding should name the file and line and say which rule it breaks.

## Every pull request

1. **No leaked secrets.** Flag any API key, token, webhook signing secret, private key, password, OAuth client secret, deploy key or `.env` value in code, tests, fixtures, docs, screenshots, logs or the PR text. Obvious placeholders such as `sk_test_local_fixture` or `whsec_local_fixture` are fine. Also flag code that logs request headers or bodies that can carry credentials, and any personal identifier (SSN, date of birth, account number) shown with more than its last 4 digits.

2. **Tracker key and PR timing.** The branch name and PR title should carry the Linear key (`WRI-…`). Agents open the PR, as a draft if they like, as soon as the branch is first pushed, so Vercel builds a preview. If the PR looks like it was opened only after a long run of pushed commits, leave a low-severity note.

3. **Docs ship with the code.** When a change alters something a doc in this repo describes (a route, a table, a webhook, a price, a setting), the doc update belongs in the same PR. Flag a code change that leaves its doc stale. A docs-only PR is allowed, but at most one per repo per day.

4. **No offer terms or guarantees without Roshawn.** Flag new or changed customer-facing copy (site, app, email, SMS, ads, store listing) that adds an offer term, guarantee, refund or money-back promise, discount, trial, swap or price that isn't already in the repo's pricing source, unless the PR links Roshawn's approval. Cold emails carry no call offers.

5. **Commercial email footer.** Any commercial or newsletter email this repo sends must show the commercial address. The address is `490 Post St Ste 500 PMB 2443, San Francisco, CA 94102`. Flag any added or changed line that uses PMB 2028.

## AI Prompt Index

- **Secret hygiene.** Only `PUBLIC_`-prefixed environment variables reach the browser in Astro. Flag a secret read from a `PUBLIC_` variable, a server-only key imported into a client component or island, and any credential committed to `scripts/` or `docs/`.
- **Server-side checks.** Convex mutations, actions and API endpoints that write data must check who the caller is and validate their input. Flag a new public write that trusts client input without validation, or an admin path without an auth check.
- **Outbound and third-party code.** Flag new third-party scripts, trackers or webhook endpoints added without a note in the PR saying why. Flag affiliate or outbound links that drop `rel="sponsored"` or `rel="nofollow"` where the existing pages use them.
- **Indexing guards.** Flag changes that remove `noindex`, robots or sitemap rules the repo's tests or CI gate rely on, unless the PR says why.

## What not to flag

- Style preferences, naming and formatting that lint already covers.
- Pre-existing problems on lines this PR doesn't touch, except where a section above says otherwise.
