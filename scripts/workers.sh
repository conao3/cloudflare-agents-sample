#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

configs=(samples/*/wrangler.jsonc combos/*/wrangler.jsonc)
config_flags=()
for config in "${configs[@]}"; do
  config_flags+=(-c "$config")
done

case "${1:-}" in
  dev)
    exec wrangler dev --port "${PORT:-8790}" -c apps/site/wrangler.jsonc "${config_flags[@]}"
    ;;
  bundle)
    # Bundles every Worker without uploading anything.
    export WRANGLER_SEND_METRICS=false
    printf '%s\0' apps/site/wrangler.jsonc redirect/wrangler.jsonc "${configs[@]}" |
      xargs -0 -P 4 -I{} bash -c '
        if output="$(wrangler deploy --dry-run -c "$1" 2>&1)"; then
          printf "%s\n" "ok $1"
        else
          printf "%s\n" "FAIL $1" "$output" >&2
          exit 1
        fi
      ' _ {}
    ;;
  deploy)
    production="$(sed -n '/"production"/,$p' apps/site/wrangler.jsonc)"
    for config in "${configs[@]}"; do
      name="$(sed -n 's/^  "name": "\(.*\)",$/\1/p' "$config")"
      if [[ "$production" != *"\"service\": \"$name\""* ]]; then
        printf '%s\n' "skip $config: the site does not bind $name in production" >&2
        continue
      fi
      wrangler deploy -c "$config"
    done
    wrangler deploy -c apps/site/wrangler.jsonc --env production
    ;;
  types)
    for config in apps/site/wrangler.jsonc "${configs[@]}"; do
      (cd "$(dirname "$config")" && wrangler types)
    done
    ;;
  *)
    printf '%s\n' "usage: scripts/workers.sh dev|bundle|deploy|types" >&2
    exit 2
    ;;
esac
