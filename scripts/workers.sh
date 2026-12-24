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
  deploy)
    for config in "${configs[@]}"; do
      name="$(sed -n 's/^  "name": "\(.*\)",$/\1/p' "$config")"
      if ! sed -n '/"production"/,$p' apps/site/wrangler.jsonc | grep -q "\"service\": \"$name\""; then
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
    printf '%s\n' "usage: scripts/workers.sh dev|deploy|types" >&2
    exit 2
    ;;
esac
