#!/bin/sh
# Vercel ignored-build-step (exit 0 = skip the build, exit 1 = build).
# The ignoreCommand in the Vercel config only calls this file and builds if it is missing,
# so deleting or ignoring this file can never skip a build by accident.
#   production env or branch main        -> build
#   dependabot/* branches                -> skip
#   preview with no open PR              -> skip (VERCEL_GIT_PULL_REQUEST_ID empty)
#   preview PR whose commit only touches docs, tests or markdown -> skip
#   anything else                        -> build
[ "$VERCEL_ENV" = production ]||[ "$VERCEL_GIT_COMMIT_REF" = main ]&&exit 1
case "$VERCEL_GIT_COMMIT_REF" in dependabot/*)exit 0;;esac
[ -z "$VERCEL_GIT_PULL_REQUEST_ID" ]&&exit 0
# RELEVANT: pathspecs for the files whose change should trigger a preview build.
RELEVANT=":/ :(top,exclude,glob)**/*.md :(top,exclude,glob)**/*.mdx :(top,exclude,glob)**/docs/** :(top,exclude,glob)**/tests/** :(top,exclude,glob)**/e2e/** :(top,exclude,glob)**/__tests__/** :(top,exclude,glob)**/*.test.* :(top,exclude,glob)**/*.spec.*"
git rev-parse -q --verify 'HEAD^' >/dev/null 2>&1 || exit 1
# shellcheck disable=SC2086
git diff --quiet HEAD^ HEAD -- $RELEVANT 2>/dev/null || exit 1
exit 0
