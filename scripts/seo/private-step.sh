#!/usr/bin/env bash
# Actions prints stdout and stderr in public logs, including query and traffic summaries.
# Keep the original exit status and any redirections to GITHUB_OUTPUT intact.
set -eu
bash -eo pipefail "$1" >/dev/null 2>&1 || {
  status=$?
  echo "::error::SEO command failed (exit $status). Check the encrypted reports for diagnostics."
  exit "$status"
}
