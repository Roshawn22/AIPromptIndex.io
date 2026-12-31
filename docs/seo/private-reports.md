# Reading SEO reports

The daily, weekly and monthly jobs upload only an age-encrypted tar archive. [Repository readers can download GitHub Actions artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts). The public recipient in `scripts/seo/recipient.txt` is sufficient to encrypt. Store the private identity separately, outside the repository and GitHub Actions. Keep an independent secure backup of the identity. Losing it makes existing ciphertext unrecoverable.

## What may be committed

This repository is public. Roshawn decided on December 30, 2026 PT that search and analytics **totals** may stay in it, such as clicks, impressions, average position, sessions and event counts for a page, query, country or date range. Do not commit downloaded report files, or anything about one person: email addresses, account or client IDs, IP addresses, or a query that names a private person.

## Local recovery

Use a trusted checkout, Node 22 and the dependencies installed by `npm ci`. The default identity is `~/.config/aipromptindex/seo.agekey` on the analyst's machine. To use a different local file, set `SEO_IDENTITY_FILE` to its path. Never paste its contents into a command or log.

Download the desired report from an approved workflow run on main. Replace the example run number below. Use the matching artifact name prefix for weekly or monthly reports. Check the file list before extracting to a new private directory.

```sh
set -eu
umask 077
run=123456789
dir="$(mktemp -d)"
gh run download "$run" --name "seo-data-pull-$run" --dir "$dir"
node scripts/seo/protect-archive.mjs open "$dir/reports.tar.gz.age" > "$dir/reports.tar.gz"
tar -tzf "$dir/reports.tar.gz"
```

Each archive contains dated report folders. Use `tar -xOzf "$dir/reports.tar.gz" ./YYYY-MM-DD/gsc-pages.json` with output redirected to a local private file to recover one report. Leave downloaded data out of version control. Archives are retained for 30 days on Actions. Save any reports needed longer to protected storage.

The private command wrapper suppresses analytics output on both public log streams. A failed command retains its exit status. If a pull fails midway, any available reports are still encrypted. A failed encryption step prevents upload.

For rotation, use a new [age identity](https://age-encryption.org/) on the analyst's machine. Test encryption and recovery locally, then change only the public recipient in the repository. Keep prior identities for older reports. Changes to the recipient, workflow or encryption code should receive the same review as changes to analytics access.
