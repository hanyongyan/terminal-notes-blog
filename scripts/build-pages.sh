#!/usr/bin/env sh
set -eu

base_url="${CF_PAGES_URL:-${SITE_URL:-}}"
if [ "${CF_PAGES_BRANCH:-}" = "main" ] && [ -n "${SITE_URL:-}" ]; then
  base_url="$SITE_URL"
fi

if [ -n "$base_url" ]; then
  exec hugo --gc --minify --baseURL "${base_url%/}/"
fi

exec hugo --gc --minify
