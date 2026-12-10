#!/bin/sh
# Vercel ignored-build-step (exit 0 = skip the build, exit 1 = build).
# The ignoreCommand in the Vercel config only calls this file and builds if it is missing,
# so deleting or ignoring this file can never skip a build by accident.
#   production env or branch main        -> build
#   dependabot/* branches                -> skip
#   preview with no open PR              -> skip (VERCEL_GIT_PULL_REQUEST_ID empty)
#   preview PR whose changes vs main only touch docs, tests, or non-content markdown -> skip
#   anything else                        -> build
[ "$VERCEL_ENV" = production ]||[ "$VERCEL_GIT_COMMIT_REF" = main ]&&exit 1
case "$VERCEL_GIT_COMMIT_REF" in dependabot/*)exit 0;;esac
[ -z "$VERCEL_GIT_PULL_REQUEST_ID" ]&&exit 0
# RELEVANT: pathspecs for the files whose change should trigger a preview build.
RELEVANT=":/ :(top,exclude,glob)**/*.md :(top,exclude,glob)**/*.mdx :(top,exclude,glob)**/docs/** :(top,exclude,glob)**/tests/** :(top,exclude,glob)**/e2e/** :(top,exclude,glob)**/__tests__/** :(top,exclude,glob)**/*.test.* :(top,exclude,glob)**/*.spec.*"
# Compare the whole PR (merge-base with main..HEAD), not just the last commit, so a code
# commit pushed before the PR existed still gets a preview. Any failure -> build.
git fetch -q --depth=50 origin main 2>/dev/null || exit 1
BASE=$(git merge-base FETCH_HEAD HEAD 2>/dev/null) || {
  git fetch -q --deepen=200 origin 2>/dev/null; git fetch -q --depth=250 origin main 2>/dev/null || exit 1
  BASE=$(git merge-base FETCH_HEAD HEAD 2>/dev/null) || exit 1
}
[ -n "$BASE" ] || exit 1
# shellcheck disable=SC2086
git diff --quiet "$BASE" HEAD -- $RELEVANT 2>/dev/null || exit 1
# Exclude pathspecs cannot be re-included. Blog and guide markdown is published
# through Astro content collections, so a change there must still build.
git diff --quiet "$BASE" HEAD -- ':(top)src/data/blog' ':(top)src/data/guides' 2>/dev/null || exit 1
exit 0
